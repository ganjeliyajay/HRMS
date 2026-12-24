import Salary from "../models/Salary.js";
import Employee from "../models/Employees.js";
import mongoose from "mongoose";

export const getAllSalaries = async (req, res) => {
    try {
        const { department, search } = req.query;

        let employees = await Employee.find()
            .populate("userId", "name email role phone profileImage")
            .populate("department", "dep_name")
            .sort({ createdAt: -1 })
            .lean();

        employees = employees.filter(e => e.userId);

        if (department && department !== "All") {
            employees = employees.filter(e => e.department?.dep_name === department || e.department?._id?.toString() === department);
        }

        if (search) {
            const term = search.toLowerCase();
            employees = employees.filter(e =>
                e.userId?.name?.toLowerCase().includes(term) ||
                e.employeeId?.toLowerCase().includes(term) ||
                e.userId?.email?.toLowerCase().includes(term) ||
                e.designation?.toLowerCase().includes(term)
            );
        }

        const employeeIds = employees.map(e => e._id);
        const activeSalaries = await Salary.find({
            employeeId: { $in: employeeIds },
            status: "active"
        }).lean();

        const salaryMap = {};
        activeSalaries.forEach(s => {
            salaryMap[s.employeeId.toString()] = s;
        });

        const enrichedEmployees = employees.map(emp => {
            const salObj = salaryMap[emp._id.toString()];
            return {
                ...emp,
                salaryDetails: salObj || {
                    basicSalary: Math.round(emp.salary * 0.6),
                    allowances: Math.round(emp.salary * 0.4),
                    deductions: 0,
                    bonus: 0,
                    overtime: 0,
                    grossSalary: emp.salary,
                    netSalary: emp.salary,
                    effectiveFrom: emp.createdAt
                }
            };
        });

        // Calculate statistics
        const totalPayroll = enrichedEmployees.reduce((sum, e) => sum + (e.salary || 0), 0);
        const totalCount = enrichedEmployees.length;
        const averageSalary = totalCount > 0 ? Math.round(totalPayroll / totalCount) : 0;
        const highEarnersCount = enrichedEmployees.filter(e => (e.salary || 0) >= 100000).length;

        return res.status(200).json({
            success: true,
            employees: enrichedEmployees,
            stats: {
                totalPayroll,
                totalCount,
                averageSalary,
                highEarnersCount
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getEmployeeSalary = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        const employee = await Employee.findById(id)
            .populate("userId", "name email role profileImage")
            .populate("department", "dep_name");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const salaryHistory = await Salary.find({ employeeId: id })
            .sort({ createdAt: -1 })
            .lean();

        const activeSalary = salaryHistory.find(s => s.status === "active") || {
            basicSalary: Math.round(employee.salary * 0.6),
            allowances: Math.round(employee.salary * 0.4),
            deductions: 0,
            bonus: 0,
            overtime: 0,
            grossSalary: employee.salary,
            netSalary: employee.salary,
            effectiveFrom: employee.createdAt
        };

        return res.status(200).json({
            success: true,
            employee,
            activeSalary,
            salaryHistory
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateEmployeeSalary = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }
        const { basicSalary, allowances = 0, deductions = 0, bonus = 0, overtime = 0 } = req.body || {};

        const basic = Number(basicSalary);
        
        let allow = 0;
        if (typeof allowances === "object" && allowances !== null) {
            allow = Object.values(allowances).reduce((acc, v) => acc + (Number(v) || 0), 0);
        } else {
            allow = Number(allowances) || 0;
        }

        let ded = 0;
        if (typeof deductions === "object" && deductions !== null) {
            ded = Object.values(deductions).reduce((acc, v) => acc + (Number(v) || 0), 0);
        } else {
            ded = Number(deductions) || 0;
        }

        const bon = Number(bonus) || 0;
        const ot = Number(overtime) || 0;

        if (isNaN(basic) || basic <= 0) {
            return res.status(400).json({
                success: false,
                message: "Basic salary must be a positive number"
            });
        }

        if (isNaN(allow) || allow < 0 || isNaN(ded) || ded < 0 || isNaN(bon) || bon < 0 || isNaN(ot) || ot < 0) {
            return res.status(400).json({
                success: false,
                message: "Salary components (allowances, deductions, bonus, overtime) must be non-negative numbers"
            });
        }

        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        // Centralized formulas:
        // Gross = Basic + Allowances + Bonus + Overtime
        // Net = Gross - Deductions
        const grossSalary = basic + allow + bon + ot;
        const netSalary = Math.max(0, grossSalary - ded);

        // Archive previous active salary and create new active salary safely with rollback on failure
        const previousActive = await Salary.findOne({ employeeId: id, status: "active" }).select("_id").lean();
        await Salary.updateMany(
            { employeeId: id, status: "active" },
            { status: "archived", effectiveTo: new Date() }
        );

        let newSalary;
        try {
            newSalary = await Salary.create({
                employeeId: id,
                basicSalary: basic,
                allowances: allow,
                deductions: ded,
                bonus: bon,
                overtime: ot,
                grossSalary,
                netSalary,
                effectiveFrom: new Date(),
                status: "active"
            });
        } catch (createErr) {
            if (previousActive?._id) {
                await Salary.findByIdAndUpdate(previousActive._id, { status: "active", effectiveTo: null });
            }
            throw createErr;
        }

        // Update employee document salary (keep grossSalary consistent with addEmployees)
        employee.salary = grossSalary;
        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Salary updated successfully",
            salary: newSalary
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMySalary = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id })
            .populate("department", "dep_name")
            .lean();

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const activeSalary = await Salary.findOne({
            employeeId: employee._id,
            status: "active"
        }).lean();

        const salaryHistory = await Salary.find({ employeeId: employee._id })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            employee,
            salary: activeSalary || {
                basicSalary: Math.round(employee.salary * 0.6),
                allowances: Math.round(employee.salary * 0.4),
                deductions: 0,
                bonus: 0,
                overtime: 0,
                grossSalary: employee.salary,
                netSalary: employee.salary
            },
            history: salaryHistory
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
