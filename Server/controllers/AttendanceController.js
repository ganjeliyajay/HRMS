import Attendance from "../models/Attendance.js";
import Employee from "../models/Employees.js";

export const checkIn = async (req, res) => {
    try {
        const user = req.user;

        const employee = await Employee.findOne({
            userId: user._id
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        // Today's date
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check if attendance is already marked
        const attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: today
        });

        if (attendance) {
            return res.status(409).json({
                success: false,
                message: "Attendance already marked for today"
            });
        }

        // Current check-in time
        const checkInTime = new Date();

        // 11:00 AM
        const lateTime = new Date();
        lateTime.setHours(11, 0, 0, 0);

        // 1:00 PM
        const halfDayTime = new Date();
        halfDayTime.setHours(13, 0, 0, 0);

        let status;

        if (checkInTime < lateTime) {
            // Before 11:00 AM
            status = "present";
        } else if (checkInTime < halfDayTime) {
            // 11:00 AM to before 1:00 PM
            status = "late";
        } else {
            // 1:00 PM or later
            status = "half_day";
        }

        const newAttendance = await Attendance.create({
            employeeId: employee._id,
            date: today,
            checkIn: checkInTime,
            status
        });

        return res.status(201).json({
            success: true,
            message: "Attendance Marked Successfully",
            attendance: newAttendance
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

        const employee = await Employee.findOne({
            userId: user._id
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        // Today's date
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find today's attendance
        const attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: today
        });

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: "Please check in first."
            });
        }

        // Check-in must exist
        if (!attendance.checkIn) {
            return res.status(400).json({
                success: false,
                message: "Please check in first."
            });
        }

        // Prevent duplicate checkout
        if (attendance.checkOut) {
            return res.status(400).json({
                success: false,
                message: "Attendance already marked for today"
            });
        }

        const checkInTime = new Date(attendance.checkIn);
        const checkOutTime = new Date();

        // Calculate working hours
        const workingMilliseconds =
            checkOutTime.getTime() - checkInTime.getTime();

        const totalHours = Number(
            (workingMilliseconds / (1000 * 60 * 60)).toFixed(2)
        );

        attendance.checkOut = checkOutTime;
        attendance.workingHours = totalHours;

        await attendance.save();

        return res.status(200).json({
            success: true,
            message: "Attendance checkout successfully",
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
        const user = req.user

        const employee = await Employee.findOne({ userId: user._id })
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' })
        }
        const attendance = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 })

        return res.status(200).json({ success: true, message: 'Attendance fetched successfully', attendance })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })

    }
}

export const getAllAttendance = async (req, res) => {
    try {

        const { date } = req.query;
        let startDate;
        let endDate;

        if (date) {
            const selectedDate = new Date(date)

            startDate = new Date(selectedDate)
            startDate.setHours(0, 0, 0, 0)

            endDate = new Date(selectedDate)
            endDate.setHours(23, 59, 59, 999)

        } else {
            const today = new Date()

            startDate = new Date(today)
            startDate.setHours(0, 0, 0, 0)

            endDate = new Date(today)
            endDate.setHours(23, 59, 59, 999)
        }

        const attendance = await Attendance.find({
            date: {
                $gte: startDate,
                $lte: endDate
            }
        }).populate({
            path: 'employeeId',
            populate: [
                {
                    path: 'userId',
                    select: 'name email profileImage'
                },
                {
                    path: 'department',
                    select: 'dep_name'
                }
            ]
        }).sort({ date: -1 }).lean()

        return res.status(200).json({
            success: true,
            message: attendance.length
                ? "Attendance fetched successfully"
                : "No attendance records found",
            attendance
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

export const getAttendanceByEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const attendance = await Attendance.find({
            employeeId: id
        })
            .populate({
                path: "employeeId",
                populate: [
                    {
                        path: "userId",
                        select: "name email profileImage"
                    },
                    {
                        path: "department",
                        select: "dep_name"
                    }
                ]
            })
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