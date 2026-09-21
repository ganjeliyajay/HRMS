import Attendance from "../models/Attendance.js";
import Employee from "../models/Employees.js";
import { getISTStartOfDay, getISTEndOfDay, getISTHoursAndMinutes } from "../utils/timeZone.js";

export const determineAttendanceStatus = (dateInput = new Date()) => {
    const { totalMinutes } = getISTHoursAndMinutes(dateInput);
    if (totalMinutes >= 780) {
        return "half_day";
    } else if (totalMinutes >= 660) {
        return "late";
    }
    return "present";
};

export const calculateWorkingHours = (checkInDate, checkOutDate) => {
    const workingMs = Math.max(0, new Date(checkOutDate).getTime() - new Date(checkInDate).getTime());
    return Number((workingMs / (1000 * 60 * 60)).toFixed(2));
};

export const checkIn = async (req, res) => {
    try {
        const user = req.user;

        const employee = await Employee.findOne({ userId: user._id });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const startOfDay = getISTStartOfDay();
        const endOfDay = getISTEndOfDay();

        // Check if attendance is already recorded for today in IST
        const existingAttendance = await Attendance.findOne({
            employeeId: employee._id,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        if (existingAttendance && existingAttendance.checkIn) {
            return res.status(409).json({
                success: false,
                message: "Attendance already marked for today"
            });
        }

        const now = new Date();
        const status = determineAttendanceStatus(now);

        let attendanceRecord;
        if (existingAttendance) {
            existingAttendance.checkIn = now;
            existingAttendance.status = status;
            await existingAttendance.save();
            attendanceRecord = existingAttendance;
        } else {
            attendanceRecord = await Attendance.create({
                employeeId: employee._id,
                date: startOfDay,
                checkIn: now,
                status
            });
        }

        return res.status(201).json({
            success: true,
            message: "Clocked in successfully",
            attendance: attendanceRecord
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const checkOut = async (req, res) => {
    try {
        const user = req.user;

        const employee = await Employee.findOne({ userId: user._id });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const startOfDay = getISTStartOfDay();
        const endOfDay = getISTEndOfDay();

        const attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        if (!attendance || !attendance.checkIn) {
            return res.status(400).json({
                success: false,
                message: "Please check in first before checking out."
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                success: false,
                message: "Attendance checkout already recorded for today"
            });
        }

        const checkInTime = new Date(attendance.checkIn);
        const checkOutTime = new Date();

        const totalHours = calculateWorkingHours(checkInTime, checkOutTime);

        attendance.checkOut = checkOutTime;
        attendance.workingHours = totalHours;
        await attendance.save();

        return res.status(200).json({
            success: true,
            message: "Clocked out successfully",
            attendance
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyAttendance = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const attendance = await Attendance.find({ employeeId: employee._id })
            .sort({ date: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Attendance fetched successfully",
            attendance
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllAttendance = async (req, res) => {
    try {
        const { date, department, status, search } = req.query;
        let dateQuery = {};

        if (date) {
            const parsed = new Date(date);
            if (!isNaN(parsed.getTime())) {
                dateQuery = {
                    date: {
                        $gte: getISTStartOfDay(parsed),
                        $lte: getISTEndOfDay(parsed)
                    }
                };
            }
        }

        let attendanceQuery = { ...dateQuery };
        if (status && status !== "All") {
            attendanceQuery.status = status.toLowerCase();
        }

        let records = await Attendance.find(attendanceQuery)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email profileImage role" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .sort({ date: -1 })
            .lean();

        // Filter out orphaned records if any
        records = records.filter(r => r.employeeId && r.employeeId.userId);

        if (department && department !== "All") {
            records = records.filter(r => r.employeeId?.department?.dep_name === department || r.employeeId?.department?._id?.toString() === department);
        }

        if (search) {
            const query = search.toLowerCase();
            records = records.filter(r => {
                const name = r.employeeId?.userId?.name?.toLowerCase() || "";
                const empId = r.employeeId?.employeeId?.toLowerCase() || "";
                const email = r.employeeId?.userId?.email?.toLowerCase() || "";
                return name.includes(query) || empId.includes(query) || email.includes(query);
            });
        }

        return res.status(200).json({
            success: true,
            attendance: records
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAttendanceByEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const attendance = await Attendance.find({ employeeId: id })
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .sort({ date: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            attendance
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};