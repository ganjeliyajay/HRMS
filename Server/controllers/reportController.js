import Employee from "../models/Employees.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Salary from "../models/Salary.js";

export const getEmployeeReport = async (req, res) => {
    try {
        const { department } = req.query;

        let query = {};
        if (department && department !== "All") query.department = department;

        const employees = await Employee.find(query)
            .populate("userId", "name email role phone city state country")
            .populate("department", "dep_name")
            .sort({ createdAt: -1 })
            .lean();

        const report = employees
            .filter(e => e.userId)
            .map(e => ({
                employeeId: e.employeeId,
                name: e.userId.name,
                email: e.userId.email,
                phone: e.userId.phone || "N/A",
                role: e.userId.role,
                department: e.department?.dep_name || "Unassigned",
                designation: e.designation,
                salary: e.salary,
                location: [e.userId.city, e.userId.state].filter(Boolean).join(", ") || "N/A",
                joiningDate: new Date(e.createdAt).toLocaleDateString()
            }));

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAttendanceReport = async (req, res) => {
    try {
        const { startDate, endDate, status } = req.query;

        let query = {};
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                query.date.$lte = end;
            }
        }
        if (status && status !== "All") {
            query.status = status.toLowerCase();
        }

        const records = await Attendance.find(query)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .sort({ date: -1 })
            .lean();

        const report = records
            .filter(r => r.employeeId && r.employeeId.userId)
            .map(r => ({
                date: new Date(r.date).toLocaleDateString(),
                employeeId: r.employeeId.employeeId,
                name: r.employeeId.userId.name,
                department: r.employeeId.department?.dep_name || "Unassigned",
                status: r.status,
                checkIn: r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : "N/A",
                checkOut: r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : "N/A",
                workingHours: r.workingHours || 0
            }));

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getLeaveReport = async (req, res) => {
    try {
        const { status, leaveType } = req.query;

        let query = {};
        if (status && status !== "All") query.status = status;
        if (leaveType && leaveType !== "All") query.leaveType = leaveType;

        const leaves = await Leave.find(query)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .sort({ createdAt: -1 })
            .lean();

        const report = leaves
            .filter(l => l.employeeId && l.employeeId.userId)
            .map(l => ({
                employeeId: l.employeeId.employeeId,
                name: l.employeeId.userId.name,
                department: l.employeeId.department?.dep_name || "Unassigned",
                leaveType: l.leaveType,
                startDate: new Date(l.startDate).toLocaleDateString(),
                endDate: new Date(l.endDate).toLocaleDateString(),
                totalDays: l.totalDays,
                status: l.status,
                reason: l.reason,
                adminComment: l.adminComment || "N/A"
            }));

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getPayrollReport = async (req, res) => {
    try {
        const { month, year, paymentStatus } = req.query;

        let query = {};
        if (month && month !== "All") query.month = parseInt(month, 10);
        if (year && year !== "All") query.year = parseInt(year, 10);
        if (paymentStatus && paymentStatus !== "All") query.paymentStatus = paymentStatus;

        const payrolls = await Payroll.find(query)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .sort({ year: -1, month: -1 })
            .lean();

        const report = payrolls
            .filter(p => p.employeeId && p.employeeId.userId)
            .map(p => ({
                period: `${p.month}/${p.year}`,
                employeeId: p.employeeId.employeeId,
                name: p.employeeId.userId.name,
                department: p.employeeId.department?.dep_name || "Unassigned",
                basicSalary: p.basicSalary,
                allowances: p.allowances,
                bonus: p.bonus,
                overtime: p.overtime,
                grossSalary: p.grossSalary,
                deductions: p.deductions,
                netSalary: p.netSalary,
                paymentStatus: p.paymentStatus,
                paymentDate: p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : "N/A"
            }));

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getSalaryReport = async (req, res) => {
    try {
        const { department, status, search } = req.query;

        let query = {};
        if (department && department !== "All") {
            query.department = department;
        }

        let employees = await Employee.find(query)
            .populate("userId", "name email role phone")
            .populate("department", "dep_name")
            .sort({ createdAt: -1 })
            .lean();

        employees = employees.filter(e => e.userId);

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
        const salaryQuery = { employeeId: { $in: employeeIds } };
        if (status && status !== "All") {
            salaryQuery.status = status.toLowerCase();
        }

        const salaries = await Salary.find(salaryQuery).sort({ effectiveFrom: -1 }).lean();

        // Map latest salary per employee
        const salaryMap = {};
        for (const s of salaries) {
            const empKey = s.employeeId.toString();
            if (!salaryMap[empKey]) {
                salaryMap[empKey] = s;
            }
        }

        const report = [];
        for (const emp of employees) {
            const empKey = emp._id.toString();
            const sal = salaryMap[empKey];

            if (status && status !== "All" && !sal) {
                continue;
            }

            const basic = sal ? sal.basicSalary : Math.round((emp.salary || 0) * 0.6);
            const allowances = sal ? sal.allowances : Math.round((emp.salary || 0) * 0.4);
            const deductions = sal ? sal.deductions : 0;
            const bonus = sal ? sal.bonus : 0;
            const overtime = sal ? sal.overtime : 0;
            const gross = sal ? sal.grossSalary : (emp.salary || 0);
            const net = sal ? sal.netSalary : (emp.salary || 0);
            const effectiveFrom = sal?.effectiveFrom ? new Date(sal.effectiveFrom).toLocaleDateString() : new Date(emp.createdAt).toLocaleDateString();
            const effectiveTo = sal?.effectiveTo ? new Date(sal.effectiveTo).toLocaleDateString() : "Present";
            const currentStatus = sal ? sal.status : "active";

            report.push({
                employeeId: emp.employeeId,
                name: emp.userId?.name || "N/A",
                department: emp.department?.dep_name || "Unassigned",
                basicSalary: basic,
                allowances,
                deductions,
                bonus,
                overtime,
                grossSalary: gross,
                netSalary: net,
                status: currentStatus,
                effectiveFrom,
                effectiveTo
            });
        }

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
