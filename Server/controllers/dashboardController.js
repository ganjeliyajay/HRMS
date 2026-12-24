import Employee from "../models/Employees.js";
import Department from "../models/Department.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Holiday from "../models/Holiday.js";
import Announcement from "../models/Announcement.js";
import { getISTStartOfDay, getISTEndOfDay, getISTMonthAndYear, formatHolidayItem } from "../utils/timeZone.js";

export const getAdminDashboardStats = async (req, res) => {
    try {
        const startOfDay = getISTStartOfDay();
        const endOfDay = getISTEndOfDay();

        const activeEmployeeIdsList = await Employee.find({ status: "Active" }).select("_id").lean();
        const activeEmployeeIdSet = new Set(activeEmployeeIdsList.map(e => String(e._id)));
        const activeEmployeesCount = activeEmployeeIdsList.length;

        const totalEmployees = await Employee.countDocuments({ status: { $ne: "Terminated" } });
        const totalDepartments = await Department.countDocuments();

        const todayAttendanceRecords = await Attendance.find({
            date: { $gte: startOfDay, $lte: endOfDay }
        }).lean();

        let todayPresent = 0;
        let todayLate = 0;
        let todayHalfDay = 0;

        todayAttendanceRecords.forEach(r => {
            if (!activeEmployeeIdSet.has(String(r.employeeId))) return;
            if (r.status === "present") todayPresent++;
            else if (r.status === "late") todayLate++;
            else if (r.status === "half_day") todayHalfDay++;
        });

        const markedCount = todayPresent + todayLate + todayHalfDay;
        const todayAbsent = Math.max(0, activeEmployeesCount - markedCount);

        const pendingLeaves = await Leave.countDocuments({ status: "Pending" });

        const now = new Date();
        const { year: currentYear, month: currentMonth } = getISTMonthAndYear(now);

        const currentMonthPayrolls = await Payroll.find({month: currentMonth, year: currentYear }).lean();

        const actualMonthlyPayroll = currentMonthPayrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
        const hasGeneratedPayroll = currentMonthPayrolls.length > 0;

        const allActiveEmployees = await Employee.find({ status: { $ne: "Terminated" } }).select("salary").lean();
        const estimatedMonthlySalary = allActiveEmployees.reduce((sum, e) => sum + (e.salary || 0), 0);

        const monthlyPayroll = actualMonthlyPayroll;

        const recentEmployees = await Employee.find()
            .populate("userId", "name email role profileImage")
            .populate("department", "dep_name")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        const formattedRecentEmployees = recentEmployees
            .filter(e => e.userId)
            .map(e => ({
                id: e._id,
                name: e.userId.name,
                email: e.userId.email,
                avatar: e.userId.profileImage,
                department: e.department?.dep_name || "General",
                position: e.designation,
                status: e.status || "Active",
                joiningDate: new Date(e.createdAt).toLocaleDateString("en-US", {
                    timeZone: "Asia/Kolkata",
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                })
            }));

        const upcomingHolidays = await Holiday.find({
            date: { $gte: startOfDay }
        })
            .sort({ date: 1 })
            .limit(4)
            .lean();

        const formattedHolidays = upcomingHolidays.map(h => formatHolidayItem(h));

        const recentAnnouncements = await Announcement.find()
            .sort({ createdAt: -1 })
            .limit(4)
            .lean();

            const attendanceRate = activeEmployeesCount > 0
            ? Math.round((markedCount / activeEmployeesCount) * 100)
            : 100;

        return res.status(200).json({
            success: true,
            dashboard: {
                totalEmployees,
                totalDepartments,
                todayPresent,
                todayLate,
                todayHalfDay,
                todayAbsent,
                attendanceRate,
                pendingLeaves,
                monthlyPayroll,
                actualMonthlyPayroll,
                estimatedMonthlySalary,
                hasGeneratedPayroll,
                recentEmployees: formattedRecentEmployees,
                holidays: formattedHolidays,
                announcements: recentAnnouncements
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
