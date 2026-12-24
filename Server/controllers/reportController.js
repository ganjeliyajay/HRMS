import Employee from "../models/Employees.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Salary from "../models/Salary.js";
import { getISTEndOfDay, getISTStartOfDay, normalizeToISTMidnight } from "../utils/timeZone.js";
import { isValidObjectId, parseStrictInt } from "../utils/validation.js";

const formatISTDate = (value) =>
    new Date(value).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });

const formatISTTime = (value) =>
    new Date(value).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });

const matchesDepartmentAndSearch = (employee, department, searchTerm) => {
    if (department && department !== "All") {
        if (String(employee?.department?._id || "") !== String(department)) {
            return false;
        }
    }
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const name = employee?.userId?.name?.toLowerCase() || "";
        const empCode = employee?.employeeId?.toLowerCase() || "";
        const email = employee?.userId?.email?.toLowerCase() || "";
        const deptName = employee?.department?.dep_name?.toLowerCase() || "";
        if (!name.includes(term) && !empCode.includes(term) && !email.includes(term) && !deptName.includes(term)) {
            return false;
        }
    }
    return true;
};

export const getEmployeeReport = async (req, res) => {
    try {
        const { department, search } = req.query;

        let query = {};
        if (department && department !== "All") {
            if (!isValidObjectId(String(department))) {
                return res.status(400).json({ success: false, message: "Invalid department ID" });
            }
            query.department = department;
        }

        const employees = await Employee.find(query)
            .populate("userId", "name email role phone city state country")
            .populate("department", "dep_name")
            .sort({ createdAt: -1 })
            .lean();

        const trimmedSearch = typeof search === "string" ? search.trim() : "";
        const report = employees
            .filter(e => e.userId && matchesDepartmentAndSearch(e, department, trimmedSearch))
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
                joiningDate: formatISTDate(e.createdAt)
            }));

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getAttendanceReport = async (req, res) => {
    try {
        const { startDate, endDate, status, department, search } = req.query;

        if (department && department !== "All" && !isValidObjectId(String(department))) {
            return res.status(400).json({ success: false, message: "Invalid department ID" });
        }

        let query = {};
        if (startDate || endDate) {
            query.date = {};
            if (startDate) {
                const startNorm = normalizeToISTMidnight(startDate);
                if (!startNorm) {
                    return res.status(400).json({ success: false, message: "Invalid startDate parameter" });
                }
                query.date.$gte = getISTStartOfDay(startNorm);
            }
            if (endDate) {
                const endNorm = normalizeToISTMidnight(endDate);
                if (!endNorm) {
                    return res.status(400).json({ success: false, message: "Invalid endDate parameter" });
                }
                query.date.$lte = getISTEndOfDay(endNorm);
            }
        }
        if (status && status !== "All") {
            query.status = String(status).toLowerCase();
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

        const trimmedSearch = typeof search === "string" ? search.trim() : "";
        const report = records
            .filter(r => r.employeeId && r.employeeId.userId && matchesDepartmentAndSearch(r.employeeId, department, trimmedSearch))
            .map(r => ({
                date: formatISTDate(r.date),
                employeeId: r.employeeId.employeeId,
                name: r.employeeId.userId.name,
                department: r.employeeId.department?.dep_name || "Unassigned",
                status: r.status,
                checkIn: r.checkIn ? formatISTTime(r.checkIn) : "N/A",
                checkOut: r.checkOut ? formatISTTime(r.checkOut) : "N/A",
                workingHours: r.workingHours || 0
            }));

        return res.status(200).json({ success: true, count: report.length, report });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getLeaveReport = async (req, res) => {
    try {
        const { status, leaveType, department, search } = req.query;

        if (department && department !== "All" && !isValidObjectId(String(department))) {
            return res.status(400).json({ success: false, message: "Invalid department ID" });
        }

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

        const trimmedSearch = typeof search === "string" ? search.trim() : "";
        const report = leaves
            .filter(l => l.employeeId && l.employeeId.userId && matchesDepartmentAndSearch(l.employeeId, department, trimmedSearch))
            .map(l => ({
                employeeId: l.employeeId.employeeId,
                name: l.employeeId.userId.name,
                department: l.employeeId.department?.dep_name || "Unassigned",
                leaveType: l.leaveType,
                startDate: formatISTDate(l.startDate),
                endDate: formatISTDate(l.endDate),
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
        const { month, year, paymentStatus, status, department, search } = req.query;

        if (department && department !== "All" && !isValidObjectId(String(department))) {
            return res.status(400).json({ success: false, message: "Invalid department ID" });
        }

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
        const effectiveStatus = paymentStatus || status;
        if (effectiveStatus && effectiveStatus !== "All") query.paymentStatus = effectiveStatus;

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

        const trimmedSearch = typeof search === "string" ? search.trim() : "";
        const report = payrolls
            .filter(p => p.employeeId && p.employeeId.userId && matchesDepartmentAndSearch(p.employeeId, department, trimmedSearch))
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
                paymentDate: p.paymentDate ? formatISTDate(p.paymentDate) : "N/A"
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
            if (!isValidObjectId(String(department))) {
                return res.status(400).json({ success: false, message: "Invalid department ID" });
            }
            query.department = department;
        }

        let employees = await Employee.find(query)
            .populate("userId", "name email role phone")
            .populate("department", "dep_name")
            .sort({ createdAt: -1 })
            .lean();

        employees = employees.filter(e => e.userId);

        if (typeof search === "string" && search.trim()) {
            const term = search.trim().toLowerCase();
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
            salaryQuery.status = String(status).toLowerCase();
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
            const effectiveFrom = sal?.effectiveFrom ? formatISTDate(sal.effectiveFrom) : formatISTDate(emp.createdAt);
            const effectiveTo = sal?.effectiveTo ? formatISTDate(sal.effectiveTo) : "Present";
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
