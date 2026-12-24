import Payroll from "../models/Payroll.js";
import Employee from "../models/Employees.js";
import Salary from "../models/Salary.js";
import Notification from "../models/Notification.js";
import LatePenalty from "../models/LatePenalty.js";
import LatePolicy from "../models/LatePolicy.js";
import ExcessLeaveDeduction from "../models/ExcessLeaveDeduction.js";
import { syncMonthlyExcessLeaveDeductions } from "../utils/leaveCalculations.js";
import { isValidObjectId, parseStrictInt } from "../utils/validation.js";

/**
 * Authoritative, audited payroll calculation and synchronization helper.
 * Safely computes salary, attaches eligible late penalties and excess leave deductions,
 * updates ledger records, and preserves idempotency.
 */
export const syncEmployeePayroll = async (emp, m, y, existingPayroll = null) => {
    // 1. Retrieve active salary structure
    const activeSalary = await Salary.findOne({
        employeeId: emp._id,
        status: "active"
    });

    let basic = 0;
    let allowances = 0;
    let baseDeductions = 0;
    let bonus = 0;
    let overtime = 0;
    let gross = 0;

    if (activeSalary) {
        basic = activeSalary.basicSalary;
        allowances = activeSalary.allowances;
        baseDeductions = activeSalary.deductions;
        bonus = activeSalary.bonus;
        overtime = activeSalary.overtime;
        gross = activeSalary.grossSalary;
    } else {
        const base = emp.salary || 0;
        basic = Math.round(base * 0.6);
        allowances = Math.round(base * 0.4);
        baseDeductions = 0;
        bonus = 0;
        overtime = 0;
        gross = base;
    }

    // 2. Late Attendance Deduction Safety Check:
    // Strictly enforce policy - only deduct if explicitly configured as monetary_deduction with positive amount.
    // Exclude Waived, Reversed, and within-grace penalties.
    let lateDeductions = 0;
    let eligiblePenalties = [];
    const activePolicy = await LatePolicy.findOne({ isActive: true });

    const penaltyQueryOr = existingPayroll
        ? [{ isDeductedInPayroll: false }, { payrollId: existingPayroll._id }]
        : [{ isDeductedInPayroll: false }];

    if (activePolicy && activePolicy.penaltyType === "monetary_deduction" && activePolicy.penaltyAmount > 0) {
        eligiblePenalties = await LatePenalty.find({
            employeeId: emp._id,
            month: m,
            year: y,
            isExceedingGrace: true,
            status: "Applied",
            $or: penaltyQueryOr
        });
        lateDeductions = eligiblePenalties.reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
    }

    // 3. Excess Leave Deduction Calculation:
    // Synchronize monthly excess leave deductions before payroll calculation
    await syncMonthlyExcessLeaveDeductions(emp._id, m, y);
    const leaveQueryOr = existingPayroll
        ? [{ isDeductedInPayroll: false }, { payrollId: existingPayroll._id }]
        : [{ isDeductedInPayroll: false }];

    const eligibleExcessLeaves = await ExcessLeaveDeduction.find({
        employeeId: emp._id,
        month: m,
        year: y,
        status: "Applied",
        $or: leaveQueryOr
    });
    const excessLeaveDeductions = Number(eligibleExcessLeaves.reduce((sum, el) => sum + (el.deductionAmount || 0), 0).toFixed(2));

    const totalDeductions = Number((baseDeductions + lateDeductions + excessLeaveDeductions).toFixed(2));
    const net = Math.max(0, Number((gross - totalDeductions).toFixed(2)));

    let record;
    if (existingPayroll) {
        existingPayroll.basicSalary = basic;
        existingPayroll.allowances = allowances;
        existingPayroll.deductions = totalDeductions;
        existingPayroll.lateDeductions = lateDeductions;
        existingPayroll.excessLeaveDeductions = excessLeaveDeductions;
        existingPayroll.bonus = bonus;
        existingPayroll.overtime = overtime;
        existingPayroll.grossSalary = gross;
        existingPayroll.netSalary = net;
        existingPayroll.updatedAt = new Date();
        record = await existingPayroll.save();
    } else {
        record = await Payroll.create({
            employeeId: emp._id,
            month: m,
            year: y,
            basicSalary: basic,
            allowances,
            deductions: totalDeductions,
            lateDeductions,
            excessLeaveDeductions,
            bonus,
            overtime,
            grossSalary: gross,
            netSalary: net,
            paymentStatus: "Pending",
            generatedAt: new Date()
        });
    }

    // 4. Update LatePenalty documents ledger
    const eligiblePenaltyIds = eligiblePenalties.map(p => p._id);
    if (eligiblePenaltyIds.length > 0) {
        await LatePenalty.updateMany(
            { _id: { $in: eligiblePenaltyIds } },
            {
                $set: {
                    isDeductedInPayroll: true,
                    payrollId: record._id,
                    deductionDate: new Date()
                }
            }
        );
    }

    // Unlink penalties that were previously linked to this payroll but are no longer eligible (e.g. Waived)
    if (existingPayroll) {
        await LatePenalty.updateMany(
            {
                payrollId: record._id,
                _id: { $nin: eligiblePenaltyIds }
            },
            {
                $set: {
                    isDeductedInPayroll: false,
                    payrollId: null,
                    deductionDate: null
                }
            }
        );
    }

    // 5. Update ExcessLeaveDeduction documents ledger
    const eligibleExcessIds = eligibleExcessLeaves.map(el => el._id);
    if (eligibleExcessIds.length > 0) {
        await ExcessLeaveDeduction.updateMany(
            { _id: { $in: eligibleExcessIds } },
            {
                $set: {
                    isDeductedInPayroll: true,
                    payrollId: record._id,
                    deductionDate: new Date()
                }
            }
        );
    }

    if (existingPayroll) {
        await ExcessLeaveDeduction.updateMany(
            {
                payrollId: record._id,
                _id: { $nin: eligibleExcessIds }
            },
            {
                $set: {
                    isDeductedInPayroll: false,
                    payrollId: null,
                    deductionDate: null
                }
            }
        );
    }

    return { record, isNew: !existingPayroll };
};

export const generatePayroll = async (req, res) => {
    try {
        const { month, year } = req.body;

        const m = parseInt(month, 10);
        const y = parseInt(year, 10);

        if (isNaN(m) || m < 1 || m > 12) {
            return res.status(400).json({
                success: false,
                message: "Month must be a valid number between 1 and 12"
            });
        }

        if (isNaN(y) || y < 2000 || y > 2100) {
            return res.status(400).json({
                success: false,
                message: "Year must be a valid 4-digit year"
            });
        }

        const employees = await Employee.find({ status: "Active" }).populate("userId");
        if (!employees.length) {
            return res.status(400).json({
                success: false,
                message: "No active employees found to generate payroll for."
            });
        }

        const generatedRecords = [];
        const updatedRecords = [];
        const skippedRecords = [];

        for (const emp of employees) {
            // Check if payroll record already exists for this employee and period
            const existingPayroll = await Payroll.findOne({
                employeeId: emp._id,
                month: m,
                year: y
            });

            if (existingPayroll) {
                // If already paid, strictly disallow modifying or overwriting
                if (existingPayroll.paymentStatus === "Paid") {
                    skippedRecords.push({
                        employeeId: emp.employeeId,
                        name: emp.userId?.name,
                        reason: "Payroll already finalized/paid - cannot overwrite"
                    });
                    continue;
                }

                // If pending, safely recalculate and synchronize late penalties and leave deductions
                try {
                    const { record } = await syncEmployeePayroll(emp, m, y, existingPayroll);
                    updatedRecords.push(record);
                } catch (syncErr) {
                    skippedRecords.push({
                        employeeId: emp.employeeId,
                        name: emp.userId?.name,
                        reason: syncErr.message
                    });
                }
                continue;
            }

            try {
                const { record } = await syncEmployeePayroll(emp, m, y, null);
                generatedRecords.push(record);

                // Notify employee
                if (emp.userId?._id) {
                    await Notification.create({
                        recipient: emp.userId._id,
                        title: "Payslip Generated",
                        message: `Your payslip for ${new Date(y, m - 1).toLocaleString("default", { month: "long" })} ${y} is now available.`,
                        type: "payroll",
                        link: "/employee-dashboard/payslips"
                    });
                }
            } catch (createErr) {
                if (createErr.code === 11000) {
                    skippedRecords.push({
                        employeeId: emp.employeeId,
                        name: emp.userId?.name,
                        reason: "Duplicate payroll record prevented by database constraint"
                    });
                } else {
                    throw createErr;
                }
            }
        }

        return res.status(201).json({
            success: true,
            message: `Payroll generation complete: ${generatedRecords.length} generated, ${updatedRecords.length} recalculated/synchronized, ${skippedRecords.length} skipped.`,
            generatedCount: generatedRecords.length,
            updatedCount: updatedRecords.length,
            skippedCount: skippedRecords.length,
            generatedRecords: [...generatedRecords, ...updatedRecords]
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Payroll record for this employee and period already exists."
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Dedicated endpoint to safely recalculate and synchronize a specific pending payroll.
 */
export const recalculatePayroll = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payroll ID"
            });
        }

        const payroll = await Payroll.findById(id);
        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: "Payroll record not found"
            });
        }

        if (payroll.paymentStatus === "Paid") {
            return res.status(400).json({
                success: false,
                message: "Cannot recalculate a finalized or paid payroll record."
            });
        }

        const emp = await Employee.findById(payroll.employeeId).populate("userId");
        if (!emp) {
            return res.status(404).json({
                success: false,
                message: "Employee associated with this payroll not found."
            });
        }

        const { record } = await syncEmployeePayroll(emp, payroll.month, payroll.year, payroll);

        return res.status(200).json({
            success: true,
            message: "Payroll synchronized and recalculated successfully.",
            payroll: record
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllPayroll = async (req, res) => {
    try {
        const { month, year, department, paymentStatus, search } = req.query;

        let query = {};
        if (month && month !== "All") {
            const parsedMonth = parseStrictInt(month, { min: 1, max: 12 });
            if (parsedMonth === null) {
                return res.status(400).json({ success: false, message: "Month must be between 1 and 12" });
            }
            query.month = parsedMonth;
        }
        if (year && year !== "All") {
            const parsedYear = parseStrictInt(year, { min: 2000, max: 2100 });
            if (parsedYear === null) {
                return res.status(400).json({ success: false, message: "Year must be a valid 4-digit year" });
            }
            query.year = parsedYear;
        }
        if (paymentStatus && paymentStatus !== "All") query.paymentStatus = paymentStatus;

        let records = await Payroll.find(query)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .sort({ year: -1, month: -1, createdAt: -1 })
            .lean();

        records = records.filter(r => r.employeeId && r.employeeId.userId);

        if (department && department !== "All") {
            records = records.filter(r => r.employeeId?.department?.dep_name === department || r.employeeId?.department?._id?.toString() === department);
        }

        if (search) {
            const term = search.toLowerCase();
            records = records.filter(r =>
                r.employeeId?.userId?.name?.toLowerCase().includes(term) ||
                r.employeeId?.employeeId?.toLowerCase().includes(term) ||
                r.employeeId?.userId?.email?.toLowerCase().includes(term)
            );
        }

        const totalPayrollAmount = records.reduce((sum, r) => sum + (r.netSalary || 0), 0);
        const paidCount = records.filter(r => r.paymentStatus === "Paid").length;
        const pendingCount = records.filter(r => r.paymentStatus === "Pending").length;

        return res.status(200).json({
            success: true,
            payrolls: records,
            stats: {
                totalCount: records.length,
                totalPayrollAmount,
                paidCount,
                pendingCount
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getPayrollById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payroll ID"
            });
        }

        const payroll = await Payroll.findById(id)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role profileImage phone address" },
                    { path: "department", select: "dep_name" }
                ]
            });

        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: "Payroll record not found"
            });
        }

        return res.status(200).json({
            success: true,
            payroll
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const markPaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payroll ID"
            });
        }

        if (!["Paid", "Pending", "Processing"].includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status. Must be 'Paid', 'Pending', or 'Processing'."
            });
        }

        const payroll = await Payroll.findById(id).populate({
            path: "employeeId",
            populate: { path: "userId", select: "_id name" }
        });

        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: "Payroll record not found"
            });
        }

        // Phase 15: Disallow reverting a finalized Paid payroll back to Pending or Processing
        if (payroll.paymentStatus === "Paid" && paymentStatus !== "Paid") {
            return res.status(400).json({
                success: false,
                message: `Cannot revert Paid payroll record back to ${paymentStatus}.`
            });
        }

        payroll.paymentStatus = paymentStatus;
        if (paymentStatus === "Paid") {
            payroll.paymentDate = new Date();
        } else {
            payroll.paymentDate = null;
        }

        await payroll.save();

        if (paymentStatus === "Paid" && payroll.employeeId?.userId?._id) {
            await Notification.create({
                recipient: payroll.employeeId.userId._id,
                title: "Salary Paid",
                message: `Your salary of ₹${payroll.netSalary.toLocaleString("en-IN")} for ${payroll.month}/${payroll.year} has been disbursed.`,
                type: "payroll",
                link: "/employee-dashboard"
            });
        }

        return res.status(200).json({
            success: true,
            message: `Payroll payment status updated to ${paymentStatus}`,
            payroll
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyPayroll = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const payrolls = await Payroll.find({ employeeId: employee._id })
            .sort({ year: -1, month: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            payrolls
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getPayslipDetails = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payslip ID"
            });
        }

        const payroll = await Payroll.findById(id)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role phone address city state zip" },
                    { path: "department", select: "dep_name" }
                ]
            });

        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: "Payslip record not found"
            });
        }

        // Phase 3.2 IDOR protection: Non-admin can only access own payslip
        if (req.user && req.user.role !== "admin") {
            const employeeUserId = payroll.employeeId?.userId?._id || payroll.employeeId?.userId;
            if (!employeeUserId || employeeUserId.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You are not authorized to view this payslip."
                });
            }
        }

        const monthName = new Date(payroll.year, payroll.month - 1).toLocaleString("default", { month: "long" });

        let latePenaltyBreakdown = [];
        if (payroll.lateDeductions > 0) {
            latePenaltyBreakdown = await LatePenalty.find({ payrollId: payroll._id })
                .select("date lateArrivalNumber penaltyAmount remarks")
                .sort({ date: 1 })
                .lean();
        }

        let excessLeaveBreakdown = [];
        if (payroll.excessLeaveDeductions > 0) {
            excessLeaveBreakdown = await ExcessLeaveDeduction.find({ payrollId: payroll._id })
                .populate("leaveId", "leaveType reason")
                .select("leaveStartDate leaveEndDate approvedDays paidDays excessDays dailyRate deductionAmount remarks")
                .sort({ leaveStartDate: 1 })
                .lean();
        }

        const statutoryDeductions = Math.max(
            0,
            Number(((payroll.deductions || 0) - (payroll.lateDeductions || 0) - (payroll.excessLeaveDeductions || 0)).toFixed(2))
        );

        const payslip = {
            payslipId: `PS-${payroll.year}${String(payroll.month).padStart(2, "0")}-${payroll.employeeId?.employeeId || "EMP"}`,
            period: `${monthName} ${payroll.year}`,
            month: payroll.month,
            year: payroll.year,
            company: {
                name: "HEMS Human Resources Ltd.",
                tagline: "Corporate Workforce Management System",
                address: "Cyber City, Technology Park, Bengaluru, Karnataka, India",
                email: "hr@company.com"
            },
            employee: {
                name: payroll.employeeId?.userId?.name || "Employee",
                employeeId: payroll.employeeId?.employeeId,
                email: payroll.employeeId?.userId?.email,
                department: payroll.employeeId?.department?.dep_name || "General",
                designation: payroll.employeeId?.designation || "Staff",
                address: payroll.employeeId?.userId?.address || "N/A"
            },
            earnings: [
                { title: "Basic Salary", amount: payroll.basicSalary },
                { title: "Allowances & HRA", amount: payroll.allowances },
                { title: "Performance Bonus", amount: payroll.bonus },
                { title: "Overtime Pay", amount: payroll.overtime }
            ],
            deductions: [
                {
                    title: "Statutory Deductions / PF",
                    amount: statutoryDeductions
                },
                ...(payroll.lateDeductions > 0 ? [
                    {
                        title: "Late Attendance Penalties",
                        amount: payroll.lateDeductions
                    }
                ] : []),
                ...(payroll.excessLeaveDeductions > 0 ? [
                    {
                        title: "Excess / Unpaid Leave Deductions",
                        amount: payroll.excessLeaveDeductions
                    }
                ] : [])
            ],
            grossSalary: payroll.grossSalary,
            totalDeductions: payroll.deductions,
            lateDeductions: payroll.lateDeductions || 0,
            latePenaltyBreakdown,
            excessLeaveDeductions: payroll.excessLeaveDeductions || 0,
            excessLeaveBreakdown,
            netSalary: payroll.netSalary,
            paymentStatus: payroll.paymentStatus,
            paymentDate: payroll.paymentDate,
            generatedAt: payroll.generatedAt
        };

        return res.status(200).json({
            success: true,
            payslip
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
