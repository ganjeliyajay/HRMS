import Leave from "../models/Leave.js";
import Employee from "../models/Employees.js";
import Salary from "../models/Salary.js";
import LeavePolicy from "../models/LeavePolicy.js";
import ExcessLeaveDeduction from "../models/ExcessLeaveDeduction.js";
import {
    getISTMonthAndYear,
    getISTDateString
} from "./timeZone.js";

/**
 * Calculates the number of calendar days in the intersection of two date ranges [startA, endA] and [startB, endB].
 * Dates are normalized to IST calendar dates (YYYY-MM-DD).
 */
export const calculateDaysInIntersection = (leaveStart, leaveEnd, periodStart, periodEnd) => {
    const lStartStr = getISTDateString(leaveStart);
    const lEndStr = getISTDateString(leaveEnd);
    const pStartStr = getISTDateString(periodStart);
    const pEndStr = getISTDateString(periodEnd);

    const effectiveStartStr = lStartStr > pStartStr ? lStartStr : pStartStr;
    const effectiveEndStr = lEndStr < pEndStr ? lEndStr : pEndStr;

    if (effectiveStartStr > effectiveEndStr) {
        return 0;
    }

    const effStart = new Date(`${effectiveStartStr}T00:00:00.000+05:30`);
    const effEnd = new Date(`${effectiveEndStr}T00:00:00.000+05:30`);
    const diffMs = effEnd.getTime() - effStart.getTime();
    return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
};

/**
 * Authoritative Monthly Excess Leave and Daily Rate Calculation.
 * Implements deterministic server-side formula:
 *   Monthly Entitlement = annualQuota / 12
 *   Daily Rate = Monthly Salary / Divisor (default 26)
 *   Excess Days = Approved Leave Days beyond paid entitlement (or 100% for Unpaid Leave)
 *   Deduction = Excess Days * Daily Rate
 */
export const calculateMonthlyExcessLeave = async (employeeId, requestedMonth = null, requestedYear = null) => {
    const now = new Date();
    const istCurrent = getISTMonthAndYear(now);
    const year = Number(requestedYear) || istCurrent.year;
    const month = Number(requestedMonth) || istCurrent.month;

    // 1. Fetch employee
    const employee = await Employee.findById(employeeId).populate("userId", "name email");
    if (!employee) return null;

    const annualQuota = Number(employee.annualLeaveQuota) >= 0 ? Number(employee.annualLeaveQuota) : 24;

    // 2. Fetch salary basis for daily rate
    // Check active Salary record first, fallback to employee.salary
    const activeSalary = await Salary.findOne({ employeeId, status: "active" });
    let monthlySalary = 0;
    if (activeSalary) {
        monthlySalary = Number(activeSalary.grossSalary) || Number(activeSalary.basicSalary) || 0;
    } else {
        monthlySalary = Number(employee.salary) || 0;
    }

    // 3. Fetch Leave Policy (divisor)
    let policy = await LeavePolicy.findOne({ isActive: true });
    if (!policy) {
        policy = await LeavePolicy.create({});
    }
    const divisor = Math.max(1, Number(policy.payrollDivisor) || 26);
    const dailyRate = Number((monthlySalary / divisor).toFixed(2));

    // 4. Monthly Entitlement
    const monthlyEntitlement = Number((annualQuota / 12).toFixed(1));

    // Boundaries in IST
    const monthStr = String(month).padStart(2, "0");
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);
    const endOfMonth = new Date(`${year}-${monthStr}-${String(lastDayOfMonth).padStart(2, "0")}T23:59:59.999+05:30`);

    // 5. Fetch all Approved leaves that intersect with this month
    const approvedLeaves = await Leave.find({
        employeeId,
        status: "Approved",
        startDate: { $lte: endOfMonth },
        endDate: { $gte: startOfMonth }
    }).sort({ startDate: 1, createdAt: 1 }).lean();

    let consumedPaidInMonth = 0;
    let totalApprovedDaysInMonth = 0;
    let totalPaidDaysInMonth = 0;
    let totalExcessDaysInMonth = 0;
    let totalExcessDeduction = 0;
    const items = [];

    for (const l of approvedLeaves) {
        const daysInMonth = calculateDaysInIntersection(l.startDate, l.endDate, startOfMonth, endOfMonth);
        if (daysInMonth <= 0) continue;

        totalApprovedDaysInMonth += daysInMonth;

        let paidForLeave = 0;
        let excessForLeave = 0;

        if (l.leaveType === "Unpaid Leave") {
            // Unpaid leave is strictly 100% excess/unpaid
            excessForLeave = daysInMonth;
            paidForLeave = 0;
        } else {
            // Paid leave types consume monthly entitlement first
            const remainingPaidEntitlement = Math.max(0, Number((monthlyEntitlement - consumedPaidInMonth).toFixed(1)));
            paidForLeave = Math.min(daysInMonth, remainingPaidEntitlement);
            excessForLeave = Math.max(0, daysInMonth - paidForLeave);
            consumedPaidInMonth += paidForLeave;
        }

        const deductionForLeave = Number((excessForLeave * dailyRate).toFixed(2));
        totalPaidDaysInMonth += paidForLeave;
        totalExcessDaysInMonth += excessForLeave;
        totalExcessDeduction = Number((totalExcessDeduction + deductionForLeave).toFixed(2));

        items.push({
            leaveId: l._id,
            leaveType: l.leaveType,
            reason: l.reason,
            startDate: l.startDate,
            endDate: l.endDate,
            daysInMonth,
            paidDays: paidForLeave,
            excessDays: excessForLeave,
            dailyRate,
            deductionAmount: deductionForLeave
        });
    }

    const remainingPaidEntitlement = Math.max(0, Number((monthlyEntitlement - totalPaidDaysInMonth).toFixed(1)));

    return {
        employeeId,
        month,
        year,
        annualQuota,
        monthlyEntitlement,
        totalApprovedDaysInMonth,
        paidDaysInMonth: totalPaidDaysInMonth,
        remainingPaidEntitlement,
        excessDaysInMonth: totalExcessDaysInMonth,
        monthlySalary,
        payrollDivisor: divisor,
        dailyRate,
        totalExcessDeduction,
        items
    };
};

/**
 * Idempotently synchronizes ExcessLeaveDeduction ledger records for an employee and period.
 */
export const syncMonthlyExcessLeaveDeductions = async (employeeId, month, year) => {
    const calc = await calculateMonthlyExcessLeave(employeeId, month, year);
    if (!calc) return [];

    const activeExcessLeaveIds = [];
    const savedRecords = [];

    for (const item of calc.items) {
        if (item.excessDays > 0) {
            activeExcessLeaveIds.push(item.leaveId);
            const record = await ExcessLeaveDeduction.findOneAndUpdate(
                { leaveId: item.leaveId, month, year },
                {
                    employeeId,
                    leaveId: item.leaveId,
                    month,
                    year,
                    leaveStartDate: item.startDate,
                    leaveEndDate: item.endDate,
                    approvedDays: item.daysInMonth,
                    paidDays: item.paidDays,
                    excessDays: item.excessDays,
                    dailyRate: item.dailyRate,
                    deductionAmount: item.deductionAmount,
                    status: "Applied",
                    remarks: `Excess leave deduction: ${item.excessDays} day(s) @ ₹${item.dailyRate}/day (${item.leaveType})`
                },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            savedRecords.push(record);
        }
    }

    // Clean up any un-deducted deduction records for leaves that no longer have excess days or are no longer approved
    await ExcessLeaveDeduction.deleteMany({
        employeeId,
        month,
        year,
        isDeductedInPayroll: false,
        leaveId: { $nin: activeExcessLeaveIds }
    });

    return savedRecords;
};

/**
 * Authoritative Leave Balance calculation for an employee across Full Year and Selected Month in IST.
 */
export const calculateEmployeeLeaveBalances = async (employeeId, requestedMonth = null, requestedYear = null) => {
    const now = new Date();
    const istCurrent = getISTMonthAndYear(now);

    const year = Number(requestedYear) || istCurrent.year;
    const month = Number(requestedMonth) || istCurrent.month;

    // Fetch employee annual quota
    const employee = await Employee.findById(employeeId).select("annualLeaveQuota");
    const annualQuota = Number(employee?.annualLeaveQuota) >= 0 ? Number(employee.annualLeaveQuota) : 24;

    // Boundaries in IST
    const startOfYear = new Date(`${year}-01-01T00:00:00.000+05:30`);
    const endOfYear = new Date(`${year}-12-31T23:59:59.999+05:30`);

    const monthStr = String(month).padStart(2, "0");
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);
    const endOfMonth = new Date(`${year}-${monthStr}-${String(lastDayOfMonth).padStart(2, "0")}T23:59:59.999+05:30`);

    // Fetch all active (Approved or Pending) leaves that intersect with the requested year
    const yearlyLeaves = await Leave.find({
        employeeId,
        status: { $in: ["Approved", "Pending"] },
        startDate: { $lte: endOfYear },
        endDate: { $gte: startOfYear }
    }).lean();

    // 1. Annual Calculation
    let annualApprovedUsed = 0;
    let annualPendingDays = 0;
    let annualPendingRequestsCount = 0;

    for (const l of yearlyLeaves) {
        const daysInYear = calculateDaysInIntersection(l.startDate, l.endDate, startOfYear, endOfYear);
        if (l.status === "Approved") {
            annualApprovedUsed += daysInYear;
        } else if (l.status === "Pending") {
            annualPendingDays += daysInYear;
            annualPendingRequestsCount += 1;
        }
    }

    const annualRemaining = Math.max(0, annualQuota - annualApprovedUsed);

    // 2. Selected Month Calculation
    let monthApprovedUsed = 0;
    let monthPendingDays = 0;
    let monthPendingRequestsCount = 0;

    for (const l of yearlyLeaves) {
        const daysInMonth = calculateDaysInIntersection(l.startDate, l.endDate, startOfMonth, endOfMonth);
        if (daysInMonth > 0) {
            if (l.status === "Approved") {
                monthApprovedUsed += daysInMonth;
            } else if (l.status === "Pending") {
                monthPendingDays += daysInMonth;
                monthPendingRequestsCount += 1;
            }
        }
    }

    // Standard monthly allocation policy: 2 days/month (annualQuota / 12)
    const monthlyEntitlement = Number((annualQuota / 12).toFixed(1));
    const monthlyRemaining = Math.max(0, Number((monthlyEntitlement - monthApprovedUsed).toFixed(1)));

    // Excess leave details for the month
    const excessCalc = await calculateMonthlyExcessLeave(employeeId, month, year);

    // Check if payroll was already generated for this month
    const existingDeductionRecord = await ExcessLeaveDeduction.findOne({
        employeeId,
        month,
        year,
        isDeductedInPayroll: true
    });

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const monthName = `${monthNames[month - 1]} ${year}`;

    return {
        annual: {
            total: annualQuota,
            used: annualApprovedUsed,
            remaining: annualRemaining,
            pending: annualPendingRequestsCount,
            pendingDays: annualPendingDays
        },
        monthly: {
            month,
            year,
            monthName,
            monthlyEntitlement,
            used: monthApprovedUsed,
            remaining: monthlyRemaining,
            pending: monthPendingRequestsCount,
            pendingDays: monthPendingDays,
            isExhausted: monthApprovedUsed >= monthlyEntitlement,
            paidDays: excessCalc?.paidDaysInMonth ?? Math.min(monthApprovedUsed, monthlyEntitlement),
            excessDays: excessCalc?.excessDaysInMonth ?? Math.max(0, monthApprovedUsed - monthlyEntitlement),
            dailyRate: excessCalc?.dailyRate ?? 0,
            estimatedExcessDeduction: excessCalc?.totalExcessDeduction ?? 0,
            isDeductedInPayroll: !!existingDeductionRecord,
            payrollDivisor: excessCalc?.payrollDivisor ?? 26,
            isSharedAnnual: true,
            policyNote: "Approved leave within monthly entitlement is paid; additional approved days are excess leave and deducted at daily rate."
        },
        // Backwards compatibility legacy fields
        total: annualQuota,
        used: annualApprovedUsed,
        remaining: annualRemaining,
        pending: annualPendingRequestsCount,
        pendingDays: annualPendingDays
    };
};
