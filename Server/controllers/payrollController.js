import Payroll from "../models/Payroll.js";
import Employee from "../models/Employees.js";
import Salary from "../models/Salary.js";
import Notification from "../models/Notification.js";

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
        const skippedRecords = [];

        for (const emp of employees) {
            // Retrieve active salary structure
            const activeSalary = await Salary.findOne({
                employeeId: emp._id,
                status: "active"
            });

            let basic = 0;
            let allowances = 0;
            let deductions = 0;
            let bonus = 0;
            let overtime = 0;
            let gross = 0;
            let net = 0;

            if (activeSalary) {
                basic = activeSalary.basicSalary;
                allowances = activeSalary.allowances;
                deductions = activeSalary.deductions;
                bonus = activeSalary.bonus;
                overtime = activeSalary.overtime;
                gross = activeSalary.grossSalary;
                net = activeSalary.netSalary;
            } else {
                const base = emp.salary || 0;
                basic = Math.round(base * 0.6);
                allowances = Math.round(base * 0.4);
                deductions = 0;
                bonus = 0;
                overtime = 0;
                gross = base;
                net = base;
            }

            try {
                const record = await Payroll.create({
                    employeeId: emp._id,
                    month: m,
                    year: y,
                    basicSalary: basic,
                    allowances,
                    deductions,
                    bonus,
                    overtime,
                    grossSalary: gross,
                    netSalary: net,
                    paymentStatus: "Pending",
                    generatedAt: new Date()
                });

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
            message: `Payroll generation complete: ${generatedRecords.length} generated, ${skippedRecords.length} already existed.`,
            generatedCount: generatedRecords.length,
            skippedCount: skippedRecords.length,
            generatedRecords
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

export const getAllPayroll = async (req, res) => {
    try {
        const { month, year, department, paymentStatus, search } = req.query;

        let query = {};
        if (month && month !== "All") query.month = parseInt(month, 10);
        if (year && year !== "All") query.year = parseInt(year, 10);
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
        const { paymentStatus } = req.body;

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

        // Phase 15: Disallow accidental rollback from Paid to Pending
        if (payroll.paymentStatus === "Paid" && paymentStatus === "Pending") {
            return res.status(400).json({
                success: false,
                message: "Cannot revert Paid payroll record back to Pending."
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
                { title: "Statutory Deductions / PF", amount: payroll.deductions }
            ],
            grossSalary: payroll.grossSalary,
            totalDeductions: payroll.deductions,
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
