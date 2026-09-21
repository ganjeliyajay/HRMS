import Employee from "../models/Employees.js";
import Department from "../models/Department.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payroll from "../models/Payroll.js";
import Holiday from "../models/Holiday.js";
import Announcement from "../models/Announcement.js";
import { getISTStartOfDay, getISTEndOfDay, getISTMonthAndYear } from "../utils/timeZone.js";

export const getAdminDashboardStats = async (req, res) => {
    try {
        const startOfDay = getISTStartOfDay();
        const endOfDay = getISTEndOfDay();

        // 1. Total Active Employees and Total Departments (exclude terminated staff from active count)
        const totalEmployees = await Employee.countDocuments({ status: { $ne: "Terminated" } });
        const totalAllEmployees = await Employee.countDocuments();
        const totalDepartments = await Department.countDocuments();

        // 2. Today's Attendance breakdown in IST
        const todayAttendanceRecords = await Attendance.find({
            date: { $gte: startOfDay, $lte: endOfDay }
        }).lean();

        let todayPresent = 0;
        let todayLate = 0;
        let todayHalfDay = 0;

        todayAttendanceRecords.forEach(r => {
            if (r.status === "present") todayPresent++;
            else if (r.status === "late") todayLate++;
            else if (r.status === "half_day") todayHalfDay++;
        });

        const markedCount = todayPresent + todayLate + todayHalfDay;
        const todayAbsent = Math.max(0, totalEmployees - markedCount);

        // 3. Pending leaves
        const pendingLeaves = await Leave.countDocuments({ status: "Pending" });

        // 4. Monthly Payroll cost vs estimated commitments in IST period
        const now = new Date();
        const { year: currentYear, month: currentMonth } = getISTMonthAndYear(now);

        const currentMonthPayrolls = await Payroll.find({
            month: currentMonth,
            year: currentYear
        }).lean();

        const actualMonthlyPayroll = currentMonthPayrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
        const hasGeneratedPayroll = currentMonthPayrolls.length > 0;

        const allActiveEmployees = await Employee.find({ status: { $ne: "Terminated" } }).select("salary").lean();
        const estimatedMonthlySalary = allActiveEmployees.reduce((sum, e) => sum + (e.salary || 0), 0);

        // Phase 20: Do not silently mix generated payroll with estimated commitments
        const monthlyPayroll = actualMonthlyPayroll;

        // 5. Recent employees (last 5)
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
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                })
            }));

        // 6. Upcoming Holidays
        const upcomingHolidays = await Holiday.find({
            date: { $gte: startOfDay }
        })
            .sort({ date: 1 })
            .limit(4)
            .lean();

        const formattedHolidays = upcomingHolidays.map(h => {
            const hDate = new Date(h.date);
            const diffDays = Math.ceil((hDate - now) / (1000 * 60 * 60 * 24));
            return {
                id: h._id,
                name: h.name,
                date: hDate.toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
                month: hDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
                dayNum: String(hDate.getDate()).padStart(2, "0"),
                daysRemaining: diffDays === 0 ? "Today" : `${diffDays} days remaining`,
                description: h.description
            };
        });

        // 7. Recent Announcements
        const recentAnnouncements = await Announcement.find()
            .sort({ createdAt: -1 })
            .limit(4)
            .lean();

        // 8. Attendance Rate
        const attendanceRate = totalEmployees > 0
            ? Math.round((markedCount / totalEmployees) * 100)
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
