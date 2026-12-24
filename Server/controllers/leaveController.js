import Leave from "../models/Leave.js";
import Employee from "../models/Employees.js";
import Notification from "../models/Notification.js";
import LeavePolicy from "../models/LeavePolicy.js";
import ExcessLeaveDeduction from "../models/ExcessLeaveDeduction.js";
import { getISTMonthAndYear, normalizeToISTMidnight } from "../utils/timeZone.js";
import { isValidObjectId } from "../utils/validation.js";
import {
    calculateEmployeeLeaveBalances,
    calculateMonthlyExcessLeave,
    syncMonthlyExcessLeaveDeductions
} from "../utils/leaveCalculations.js";

const formatISTDate = (dateVal) =>
    new Date(dateVal).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });

export const applyLeave = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        if (employee.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Only active employees can apply for leave."
            });
        }

        const { leaveType, startDate, endDate, reason } = req.body || {};

        if (
            typeof leaveType !== "string" ||
            !startDate ||
            !endDate ||
            typeof reason !== "string" ||
            !reason.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Leave type, start date, end date, and reason are required"
            });
        }

        const start = normalizeToISTMidnight(startDate);
        const end = normalizeToISTMidnight(endDate);

        if (!start || !end) {
            return res.status(400).json({
                success: false,
                message: "Invalid start or end date"
            });
        }

        if (end < start) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be earlier than start date"
            });
        }

        const VALID_LEAVE_TYPES = ["Sick Leave", "Casual Leave", "Paid Leave", "Unpaid Leave"];
        if (!VALID_LEAVE_TYPES.includes(leaveType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid leave type. Allowed types: ${VALID_LEAVE_TYPES.join(", ")}`
            });
        }

        // Authoritative backend totalDays calculation (inclusive of start and end day)
        const diffMs = end.getTime() - start.getTime();
        const totalDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);

        // Overlapping leave check for Pending or Approved leaves
        const overlapping = await Leave.findOne({
            employeeId: employee._id,
            status: { $in: ["Pending", "Approved"] },
            startDate: { $lte: end },
            endDate: { $gte: start }
        });

        if (overlapping) {
            return res.status(400).json({
                success: false,
                message: `You already have an active (${overlapping.status.toLowerCase()}) leave overlapping with this date range.`
            });
        }

        // Leave quota validation using authoritative balance calculation in IST (including pending paid requests)
        const { year: leaveYear } = getISTMonthAndYear(start);
        const balanceData = await calculateEmployeeLeaveBalances(employee._id, null, leaveYear);
        const effectiveAvailable = Math.max(
            0,
            balanceData.annual.remaining - (balanceData.annual.pendingDays || 0)
        );

        if (leaveType !== "Unpaid Leave" && totalDays > effectiveAvailable) {
            return res.status(400).json({
                success: false,
                message: `Insufficient leave balance. You requested ${totalDays} day(s) but only have ${effectiveAvailable} available day(s) (${balanceData.annual.remaining} remaining, ${balanceData.annual.pendingDays || 0} pending).`
            });
        }

        const newLeave = await Leave.create({
            employeeId: employee._id,
            leaveType,
            startDate: start,
            endDate: end,
            totalDays,
            reason: reason.trim(),
            status: "Pending"
        });

        // Create admin notification targeted strictly to admins
        await Notification.create({
            recipient: null,
            targetAudience: "admin",
            title: "New Leave Application",
            message: `${user.name} submitted a ${leaveType} application for ${totalDays} day(s).`,
            type: "leave",
            link: "/admin-dashboard/leaves"
        });

        return res.status(201).json({
            success: true,
            message: "Leave application submitted successfully",
            leave: newLeave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyLeaves = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const leaves = await Leave.find({ employeeId: employee._id })
            .sort({ createdAt: -1 })
            .lean();

        // Calculate dynamic leave balance for full year and selected month in IST
        const { month, year } = req.query;
        const leaveBalance = await calculateEmployeeLeaveBalances(employee._id, month, year);

        return res.status(200).json({
            success: true,
            leaves,
            leaveBalance
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllLeaves = async (req, res) => {
    try {
        const { status, leaveType, department, search } = req.query;

        let query = {};
        if (status && status !== "All") {
            query.status = status;
        }
        if (leaveType && leaveType !== "All") {
            query.leaveType = leaveType;
        }

        let leaves = await Leave.find(query)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 })
            .lean();

        // Filter out orphaned records
        leaves = leaves.filter(l => l.employeeId && l.employeeId.userId);

        if (department && department !== "All") {
            leaves = leaves.filter(l => l.employeeId?.department?.dep_name === department || l.employeeId?.department?._id?.toString() === department);
        }

        if (search) {
            const queryTerm = search.toLowerCase();
            leaves = leaves.filter(l => {
                const name = l.employeeId?.userId?.name?.toLowerCase() || "";
                const empId = l.employeeId?.employeeId?.toLowerCase() || "";
                const email = l.employeeId?.userId?.email?.toLowerCase() || "";
                const desig = l.employeeId?.designation?.toLowerCase() || "";
                return name.includes(queryTerm) || empId.includes(queryTerm) || email.includes(queryTerm) || desig.includes(queryTerm);
            });
        }

        return res.status(200).json({
            success: true,
            leaves
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getLeaveById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave ID"
            });
        }
        const leave = await Leave.findById(id)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .populate("reviewedBy", "name email");

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave application not found"
            });
        }

        return res.status(200).json({
            success: true,
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const approveLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminComment } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave ID"
            });
        }

        const leave = await Leave.findById(id).populate({
            path: "employeeId",
            populate: { path: "userId", select: "name email _id" }
        });

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave application not found"
            });
        }

        // Phase 13: Invalid status transitions must be blocked
        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot approve leave with status '${leave.status}'. Only pending leaves can be approved.`
            });
        }

        const empId = leave.employeeId?._id || leave.employeeId;
        const { month: startMonth, year: startYear } = getISTMonthAndYear(leave.startDate);

        // Re-validate remaining annual leave balance at approval time
        if (leave.leaveType !== "Unpaid Leave") {
            const balanceData = await calculateEmployeeLeaveBalances(empId, null, startYear);
            if (leave.totalDays > balanceData.annual.remaining) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot approve leave: employee has ${balanceData.annual.remaining} remaining day(s), which is less than the requested ${leave.totalDays} day(s).`
                });
            }
        }

        leave.status = "Approved";
        if (typeof adminComment === "string") leave.adminComment = adminComment.trim();
        leave.reviewedBy = req.user._id;
        leave.reviewedAt = new Date();

        await leave.save();

        // Synchronize excess leave deductions for the leave period
        const { month: endMonth, year: endYear } = getISTMonthAndYear(leave.endDate);

        await syncMonthlyExcessLeaveDeductions(empId, startMonth, startYear);
        if (startMonth !== endMonth || startYear !== endYear) {
            await syncMonthlyExcessLeaveDeductions(empId, endMonth, endYear);
        }

        // Create notification for employee
        if (leave.employeeId?.userId?._id) {
            await Notification.create({
                recipient: leave.employeeId.userId._id,
                title: "Leave Approved",
                message: `Your leave application from ${formatISTDate(leave.startDate)} has been approved.`,
                type: "leave",
                link: "/employee-dashboard/leaves"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Leave approved successfully",
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const rejectLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminComment } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave ID"
            });
        }

        const leave = await Leave.findById(id).populate({
            path: "employeeId",
            populate: { path: "userId", select: "name email _id" }
        });

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave application not found"
            });
        }

        // Phase 13: Invalid status transitions must be blocked
        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot reject leave with status '${leave.status}'. Only pending leaves can be rejected.`
            });
        }

        leave.status = "Rejected";
        if (typeof adminComment === "string") leave.adminComment = adminComment.trim();
        leave.reviewedBy = req.user._id;
        leave.reviewedAt = new Date();

        await leave.save();

        // Reconcile/remove any un-deducted excess leave deductions
        const empId = leave.employeeId?._id || leave.employeeId;
        const { month: startMonth, year: startYear } = getISTMonthAndYear(leave.startDate);
        const { month: endMonth, year: endYear } = getISTMonthAndYear(leave.endDate);

        await syncMonthlyExcessLeaveDeductions(empId, startMonth, startYear);
        if (startMonth !== endMonth || startYear !== endYear) {
            await syncMonthlyExcessLeaveDeductions(empId, endMonth, endYear);
        }

        // Create notification for employee
        if (leave.employeeId?.userId?._id) {
            await Notification.create({
                recipient: leave.employeeId.userId._id,
                title: "Leave Rejected",
                message: `Your leave application from ${formatISTDate(leave.startDate)} was rejected.${typeof adminComment === "string" && adminComment.trim() ? " Reason: " + adminComment.trim() : ""}`,
                type: "leave",
                link: "/employee-dashboard/leaves"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Leave rejected successfully",
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const cancelLeave = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave ID"
            });
        }
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const leave = await Leave.findOne({ _id: id, employeeId: employee._id });
        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave record not found or not owned by you"
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel a leave with status '${leave.status}'. Only pending leaves can be cancelled.`
            });
        }

        leave.status = "Cancelled";
        await leave.save();

        // Reconcile excess deductions
        const { month: startMonth, year: startYear } = getISTMonthAndYear(leave.startDate);
        const { month: endMonth, year: endYear } = getISTMonthAndYear(leave.endDate);

        await syncMonthlyExcessLeaveDeductions(employee._id, startMonth, startYear);
        if (startMonth !== endMonth || startYear !== endYear) {
            await syncMonthlyExcessLeaveDeductions(employee._id, endMonth, endYear);
        }

        return res.status(200).json({
            success: true,
            message: "Leave cancelled successfully",
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getLeaveBalance = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const { month, year } = req.query;
        const leaveBalance = await calculateEmployeeLeaveBalances(employee._id, month, year);

        return res.status(200).json({
            success: true,
            leaveBalance
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getLeavePolicy = async (req, res) => {
    try {
        let policy = await LeavePolicy.findOne({ isActive: true });
        if (!policy) {
            policy = await LeavePolicy.create({});
        }
        return res.status(200).json({
            success: true,
            policy
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateLeavePolicy = async (req, res) => {
    try {
        const { payrollDivisor, annualLeaveQuotaDefault, salaryBasis, name, description } = req.body;

        if (payrollDivisor !== undefined && (isNaN(Number(payrollDivisor)) || Number(payrollDivisor) < 1)) {
            return res.status(400).json({
                success: false,
                message: "Payroll divisor must be a valid number of at least 1 payable day"
            });
        }

        if (annualLeaveQuotaDefault !== undefined && (isNaN(Number(annualLeaveQuotaDefault)) || Number(annualLeaveQuotaDefault) < 0)) {
            return res.status(400).json({
                success: false,
                message: "Annual leave quota must be a non-negative number"
            });
        }

        let policy = await LeavePolicy.findOne({ isActive: true });
        if (!policy) {
            policy = new LeavePolicy({});
        }

        if (payrollDivisor !== undefined) policy.payrollDivisor = Number(payrollDivisor);
        if (annualLeaveQuotaDefault !== undefined) policy.annualLeaveQuotaDefault = Number(annualLeaveQuotaDefault);
        if (salaryBasis && ["basic", "gross"].includes(salaryBasis)) policy.salaryBasis = salaryBasis;
        if (name) policy.name = name.trim();
        if (description) policy.description = description.trim();

        await policy.save();

        return res.status(200).json({
            success: true,
            message: "Leave and excess deduction policy updated successfully",
            policy
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyExcessLeaveSummary = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee profile not found" });
        }

        const { month, year } = req.query;
        const istCurrent = getISTMonthAndYear(new Date());
        const m = Number(month) || istCurrent.month;
        const y = Number(year) || istCurrent.year;

        const summary = await calculateMonthlyExcessLeave(employee._id, m, y);
        const deductionRecords = await ExcessLeaveDeduction.find({
            employeeId: employee._id,
            month: m,
            year: y
        }).populate("payrollId", "netSalary paymentStatus paymentDate");

        return res.status(200).json({
            success: true,
            summary,
            deductionRecords
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAdminExcessLeaveSummary = async (req, res) => {
    try {
        const { month, year, department, search } = req.query;
        const istCurrent = getISTMonthAndYear(new Date());
        const m = Number(month) || istCurrent.month;
        const y = Number(year) || istCurrent.year;

        let empQuery = { status: "Active" };
        if (department && department !== "All") {
            empQuery.department = department;
        }

        const employees = await Employee.find(empQuery)
            .populate("userId", "name email profileImage")
            .populate("department", "dep_name")
            .lean();

        let employeeSummaries = [];
        let totalEmployeesWithExcess = 0;
        let totalExcessDays = 0;
        let totalEstimatedDeductions = 0;
        let totalDeductedInPayroll = 0;

        for (const emp of employees) {
            const summary = await calculateMonthlyExcessLeave(emp._id, m, y);
            if (!summary) continue;

            const existingDeduction = await ExcessLeaveDeduction.findOne({
                employeeId: emp._id,
                month: m,
                year: y
            });

            const isDeducted = !!(existingDeduction && existingDeduction.isDeductedInPayroll);
            if (summary.excessDaysInMonth > 0) {
                totalEmployeesWithExcess += 1;
                totalExcessDays += summary.excessDaysInMonth;
                totalEstimatedDeductions = Number((totalEstimatedDeductions + summary.totalExcessDeduction).toFixed(2));
                if (isDeducted) {
                    totalDeductedInPayroll = Number((totalDeductedInPayroll + (existingDeduction.deductionAmount || summary.totalExcessDeduction)).toFixed(2));
                }
            }

            employeeSummaries.push({
                employee: {
                    _id: emp._id,
                    employeeId: emp.employeeId,
                    name: emp.userId?.name || "N/A",
                    email: emp.userId?.email || "N/A",
                    designation: emp.designation,
                    department: emp.department?.dep_name || "General"
                },
                ...summary,
                isDeductedInPayroll: isDeducted,
                payrollId: existingDeduction?.payrollId || null
            });
        }

        if (search) {
            const term = search.toLowerCase();
            employeeSummaries = employeeSummaries.filter(es =>
                es.employee.name.toLowerCase().includes(term) ||
                es.employee.employeeId.toLowerCase().includes(term) ||
                es.employee.email.toLowerCase().includes(term)
            );
        }

        let policy = await LeavePolicy.findOne({ isActive: true });
        if (!policy) policy = await LeavePolicy.create({});

        return res.status(200).json({
            success: true,
            month: m,
            year: y,
            policy,
            stats: {
                totalEmployeesTracked: employeeSummaries.length,
                totalEmployeesWithExcess,
                totalExcessDays,
                totalEstimatedDeductions,
                totalDeductedInPayroll
            },
            employeeSummaries
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
