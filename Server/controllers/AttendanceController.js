import Attendance from "../models/Attendance.js";
import Employee from "../models/Employees.js";
import User from "../models/Users.js";
import Notification from "../models/Notification.js";
import LatePenalty from "../models/LatePenalty.js";
import LatePolicy from "../models/LatePolicy.js";
import Payroll from "../models/Payroll.js";
import {
    getISTStartOfDay,
    getISTEndOfDay,
    getISTHoursAndMinutes,
    getISTMonthAndYear,
    normalizeToISTMidnight
} from "../utils/timeZone.js";
import { escapeRegex, isValidObjectId, parseStrictInt } from "../utils/validation.js";

const parseTimeToMinutes = (timeStr, fallbackMinutes) => {
    if (typeof timeStr !== "string") return fallbackMinutes;
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return fallbackMinutes;
    const hours = Number(match[1]);
    const mins = Number(match[2]);
    if (hours < 0 || hours > 23 || mins < 0 || mins > 59) return fallbackMinutes;
    return hours * 60 + mins;
};

export const determineAttendanceStatus = (dateInput = new Date(), policy = null) => {
    const { totalMinutes } = getISTHoursAndMinutes(dateInput);
    const workStartMinutes = parseTimeToMinutes(policy?.workStartTime, 9 * 60);
    const graceCutoffMinutes = parseTimeToMinutes(policy?.graceCheckInTime, 9 * 60 + 30);
    const halfDayMinutes = Math.max(graceCutoffMinutes + 1, workStartMinutes + 240);

    if (totalMinutes >= halfDayMinutes) {
        return "half_day";
    } else if (totalMinutes > graceCutoffMinutes) {
        return "late";
    }
    return "present";
};

export const calculateWorkingHours = (checkInDate, checkOutDate) => {
    const workingMs = Math.max(0, new Date(checkOutDate).getTime() - new Date(checkInDate).getTime());
    return Number((workingMs / (1000 * 60 * 60)).toFixed(2));
};

export const reconcileMonthlyLatePenalties = async (employeeId, month, year) => {
    const monthStr = String(month).padStart(2, "0");
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);
    const endOfMonth = new Date(`${year}-${monthStr}-${String(lastDayOfMonth).padStart(2, "0")}T23:59:59.999+05:30`);

    let policy = await LatePolicy.findOne({ isActive: true });
    if (!policy) {
        policy = await LatePolicy.create({});
    }

    const monthlyGraceLimit = policy.monthlyGraceLimit ?? 3;
    const isMonetaryPolicy = policy.penaltyType === "monetary_deduction" && Number(policy.penaltyAmount) > 0;

    // 1. Fetch all 'late' attendances for this employee in this month, strictly ordered chronologically
    const lateAttendances = await Attendance.find({
        employeeId,
        status: "late",
        date: { $gte: startOfMonth, $lte: endOfMonth }
    }).sort({ date: 1, checkIn: 1, _id: 1 });

    const validAttendanceIds = lateAttendances.map(a => a._id);
    const reconciledPenalties = [];

    // 2. Assign strictly 1, 2, 3... in chronological order
    for (let i = 0; i < lateAttendances.length; i++) {
        const att = lateAttendances[i];
        const lateArrivalNumber = i + 1;
        const isExceeding = lateArrivalNumber > monthlyGraceLimit;
        const penaltyAmount = isExceeding ? (isMonetaryPolicy ? Number(policy.penaltyAmount) : 0) : 0;

        let remarks = "";
        if (!isExceeding) {
            remarks = `Allowed within monthly grace period (Late Incident #${lateArrivalNumber})`;
        } else if (isMonetaryPolicy) {
            remarks = `Exceeded monthly late grace allowance (Late Incident #${lateArrivalNumber}). Monetary penalty applied: ₹${penaltyAmount}`;
        } else if (policy.penaltyType === "monetary_deduction") {
            remarks = `Exceeded monthly late grace allowance (Late Incident #${lateArrivalNumber}). Monetary policy active, penalty amount requires configuration`;
        } else {
            remarks = `Exceeded monthly late grace allowance (Late Incident #${lateArrivalNumber}). Advisory warning issued`;
        }

        const existingPenalty = await LatePenalty.findOne({ attendanceId: att._id });
        let statusToSet = "Applied";
        if (existingPenalty && existingPenalty.status === "Waived") {
            statusToSet = "Waived";
        }

        const updateDoc = {
            employeeId,
            attendanceId: att._id,
            date: att.date,
            month,
            year,
            checkInTime: att.checkIn,
            lateArrivalNumber,
            isExceedingGrace: isExceeding,
            penaltyType: policy.penaltyType || "warning",
            penaltyAmount: statusToSet === "Waived" ? 0 : penaltyAmount,
            status: statusToSet,
            remarks
        };

        const pen = await LatePenalty.findOneAndUpdate(
            { attendanceId: att._id },
            { $set: updateDoc },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        reconciledPenalties.push(pen);
    }

    await LatePenalty.deleteMany({
        employeeId,
        month,
        year,
        isDeductedInPayroll: false,
        attendanceId: { $nin: validAttendanceIds }
    });

    return reconciledPenalties;
};

export const recordLatePenaltyIfApplicable = async (employeeIdOrAttendance, maybeRecord) => {
    try {
        let employeeId;
        let attendanceRecord;

        if (maybeRecord) {
            employeeId = employeeIdOrAttendance;
            attendanceRecord = maybeRecord;
        } else if (employeeIdOrAttendance && employeeIdOrAttendance.employeeId) {
            attendanceRecord = employeeIdOrAttendance;
            employeeId = attendanceRecord.employeeId;
        } else if (employeeIdOrAttendance) {
            attendanceRecord = await Attendance.findById(employeeIdOrAttendance);
            if (!attendanceRecord) return null;
            employeeId = attendanceRecord.employeeId;
        }

        if (!attendanceRecord) return null;

        const { month, year } = getISTMonthAndYear(attendanceRecord.date);
        const monthStr = String(month).padStart(2, "0");
        const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);

        // If attendance status is not late, run reconciliation to clean up any old penalty
        if (attendanceRecord.status !== "late") {
            await reconcileMonthlyLatePenalties(employeeId, month, year);
            return null;
        }

        // Reconcile all late attendances chronologically for this employee and month
        const reconciled = await reconcileMonthlyLatePenalties(employeeId, month, year);
        const penalty = reconciled.find(p => p.attendanceId.toString() === attendanceRecord._id.toString()) ||
            await LatePenalty.findOne({ attendanceId: attendanceRecord._id });

        if (!penalty) return null;

        let policy = await LatePolicy.findOne({ isActive: true });
        if (!policy) policy = await LatePolicy.create({});
        const lateArrivalNumber = penalty.lateArrivalNumber;
        const isExceeding = penalty.isExceedingGrace;
        const isMonetary = policy.penaltyType === "monetary_deduction" && Number(policy.penaltyAmount) > 0;

        try {
            const emp = await Employee.findById(employeeId).select("userId employeeId");
            if (emp && emp.userId) {
                const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                const monthName = monthNames[month] || `Month ${month}`;

                const graceLimit = policy.monthlyGraceLimit ?? 3;
                if (lateArrivalNumber === graceLimit) {
                    const notifTitle = "Late Arrival Grace Exhausted";
                    const existingNotif = await Notification.findOne({
                        recipient: emp.userId,
                        title: notifTitle,
                        createdAt: { $gte: startOfMonth }
                    });
                    if (!existingNotif) {
                        await Notification.create({
                            recipient: emp.userId,
                            title: notifTitle,
                            message: `You have used your ${graceLimit} free late arrival(s) for ${monthName} ${year}. Any subsequent late check-ins this month will trigger a penalty under company policy.`,
                            type: "attendance",
                            link: "/employee-dashboard/late-penalties"
                        });
                    }
                } else if (isExceeding) {
                    const notifTitle = isMonetary ? "Late Attendance Penalty Applied" : "Late Attendance Warning";
                    const existingNotif = await Notification.findOne({
                        recipient: emp.userId,
                        message: { $regex: new RegExp(`Incident #${lateArrivalNumber}`, "i") },
                        createdAt: { $gte: startOfMonth }
                    });
                    if (!existingNotif) {
                        const appliedAmount = penalty.penaltyAmount ?? policy.penaltyAmount ?? 0;
                        const notifBody = isMonetary
                            ? `Late check-in #${lateArrivalNumber} for ${monthName} ${year} exceeded your free grace allowance. A penalty of ₹${appliedAmount} has been recorded.`
                            : `Late check-in #${lateArrivalNumber} for ${monthName} ${year} exceeded your monthly free grace allowance. Please ensure timely arrivals.`;
                        await Notification.create({
                            recipient: emp.userId,
                            title: notifTitle,
                            message: notifBody,
                            type: "attendance",
                            link: "/employee-dashboard/late-penalties"
                        });
                    }
                }
            }
        } catch (notifErr) {
            console.error("[Attendance] Late penalty notification error:", notifErr.message);
        }

        return penalty;
    } catch (err) {
        console.error("[Attendance] recordLatePenaltyIfApplicable error:", err.message);
        return null;
    }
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

        if (employee.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Only active employees can check in."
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

        const activePolicy = await LatePolicy.findOne({ isActive: true }).lean();
        const now = new Date();
        const status = determineAttendanceStatus(now, activePolicy);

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

        if (status === "late") {
            await recordLatePenaltyIfApplicable(employee._id, attendanceRecord);
        }

        return res.status(201).json({
            success: true,
            message: "Clocked in successfully",
            attendance: attendanceRecord
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Attendance already marked for today"
            });
        }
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

        if (employee.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Only active employees can check out."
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
            const normalized = normalizeToISTMidnight(date);
            if (!normalized) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date filter"
                });
            }
            dateQuery = {
                date: {
                    $gte: getISTStartOfDay(normalized),
                    $lte: getISTEndOfDay(normalized)
                }
            };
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

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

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

export const calculateEmployeeLateSummary = async (employeeId, requestedMonth = null, requestedYear = null) => {
    const now = new Date();
    const istCurrent = getISTMonthAndYear(now);
    const month = Number(requestedMonth) || istCurrent.month;
    const year = Number(requestedYear) || istCurrent.year;

    const monthStr = String(month).padStart(2, "0");
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);
    const endOfMonth = new Date(`${year}-${monthStr}-${String(lastDayOfMonth).padStart(2, "0")}T23:59:59.999+05:30`);

    const monthlyRecords = await Attendance.find({
        employeeId,
        date: { $gte: startOfMonth, $lte: endOfMonth }
    }).sort({ date: 1 });

    const presentCount = monthlyRecords.filter(a => a.status === "present").length;
    const lateCount = monthlyRecords.filter(a => a.status === "late").length;
    const halfDayCount = monthlyRecords.filter(a => a.status === "half_day").length;
    const absentCount = monthlyRecords.filter(a => a.status === "absent").length;

    let policy = await LatePolicy.findOne({ isActive: true });
    if (!policy) {
        policy = await LatePolicy.create({});
    }

    const allowedGraceLimit = policy.monthlyGraceLimit ?? 3;
    const remainingGrace = Math.max(0, allowedGraceLimit - lateCount);

    const penalties = await LatePenalty.find({
        employeeId,
        month,
        year
    }).populate("attendanceId").sort({ date: -1 });

    const activePenalties = penalties.filter(p => p.status === "Applied" && p.isExceedingGrace);
    const waivedPenalties = penalties.filter(p => p.status === "Waived");
    const deductedPenalties = penalties.filter(p => p.isDeductedInPayroll);

    const freeLatesConsumed = Math.min(lateCount, allowedGraceLimit);
    const exceededCount = Math.max(0, lateCount - allowedGraceLimit);
    const totalPenaltyAmount = activePenalties.reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
    const deductedPenaltyAmount = deductedPenalties.reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
    const pendingPenaltyAmount = activePenalties.filter(p => !p.isDeductedInPayroll).reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
    const isPolicyConfigured = policy.penaltyType === "monetary_deduction" ? (policy.penaltyAmount > 0) : true;
    const policyRequiresConfiguration = policy.penaltyType === "monetary_deduction" && (!policy.penaltyAmount || policy.penaltyAmount <= 0);

    return {
        month,
        year,
        totalWorkingDays: monthlyRecords.length,
        presentCount,
        lateCount,
        totalLateArrivals: lateCount,
        halfDayCount,
        absentCount,
        allowedGraceLimit,
        freeLateLimit: allowedGraceLimit,
        freeLatesConsumed,
        remainingGrace,
        remainingFreeLates: remainingGrace,
        exceededCount,
        penaltyCount: activePenalties.length,
        waivedCount: waivedPenalties.length,
        deductedCount: deductedPenalties.length,
        totalPenaltyAmount,
        deductedPenaltyAmount,
        pendingPenaltyAmount,
        penaltyStatus: lateCount > allowedGraceLimit ? "Threshold Exceeded" : "Good Standing",
        policyType: policy.penaltyType,
        policyAmount: policy.penaltyAmount,
        policyConfigured: isPolicyConfigured,
        policyRequiresConfiguration,
        policyDescription: policy.description,
        penalties
    };
};

export const getMyLateSummary = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const summary = await calculateEmployeeLateSummary(employee._id, req.query.month, req.query.year);

        return res.status(200).json({
            success: true,
            summary
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyLatePenalties = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const { month, year, status } = req.query;
        const filter = { employeeId: employee._id };
        if (month) filter.month = Number(month);
        if (year) filter.year = Number(year);
        if (status && status !== "All") {
            if (status === "Deducted") {
                filter.isDeductedInPayroll = true;
            } else if (status === "Exceeded") {
                filter.isExceedingGrace = true;
                filter.status = "Applied";
            } else {
                filter.status = status;
            }
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
        const skip = (page - 1) * limit;

        const totalRecords = await LatePenalty.countDocuments(filter);
        const penalties = await LatePenalty.find(filter)
            .populate("attendanceId")
            .populate("payrollId", "month year paymentStatus paymentDate netSalary")
            .sort({ date: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        const summary = await calculateEmployeeLateSummary(employee._id, month, year);

        return res.status(200).json({
            success: true,
            penalties,
            summary,
            pagination: {
                total: totalRecords,
                page,
                limit,
                totalPages: Math.ceil(totalRecords / limit) || 1
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAdminLateTracking = async (req, res) => {
    try {
        const now = new Date();
        const istCurrent = getISTMonthAndYear(now);
        const month = Number(req.query.month) || istCurrent.month;
        const year = Number(req.query.year) || istCurrent.year;

        const monthStr = String(month).padStart(2, "0");
        const lastDayOfMonth = new Date(year, month, 0).getDate();
        const startOfMonth = new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);
        const endOfMonth = new Date(`${year}-${monthStr}-${String(lastDayOfMonth).padStart(2, "0")}T23:59:59.999+05:30`);

        let policy = await LatePolicy.findOne({ isActive: true });
        if (!policy) {
            policy = await LatePolicy.create({});
        }
        const allowedGraceLimit = policy.monthlyGraceLimit ?? 3;

        const employees = await Employee.find({ status: { $ne: "Terminated" } })
            .populate("userId", "name email profileImage")
            .populate("department", "dep_name")
            .lean();

        const allMonthlyAttendance = await Attendance.find({
            date: { $gte: startOfMonth, $lte: endOfMonth }
        }).lean();
        const allMonthlyPenalties = await LatePenalty.find({
            month,
            year
        }).populate("reviewedBy", "name email").lean();

        const employeeSummaries = employees.map(emp => {
            const empAttendance = allMonthlyAttendance.filter(a => String(a.employeeId) === String(emp._id));
            const empPenalties = allMonthlyPenalties.filter(p => String(p.employeeId) === String(emp._id));

            const presentCount = empAttendance.filter(a => a.status === "present").length;
            const lateCount = empAttendance.filter(a => a.status === "late").length;
            const halfDayCount = empAttendance.filter(a => a.status === "half_day").length;
            const absentCount = empAttendance.filter(a => a.status === "absent").length;

            const remainingGrace = Math.max(0, allowedGraceLimit - lateCount);
            const activePenaltiesCount = empPenalties.filter(p => p.status === "Applied" && p.isExceedingGrace).length;

            return {
                employee: {
                    _id: emp._id,
                    employeeId: emp.employeeId,
                    name: emp.userId?.name || "Unknown",
                    email: emp.userId?.email || "Unknown",
                    department: emp.department?.dep_name || "General",
                    designation: emp.designation,
                    profileImage: emp.userId?.profileImage
                },
                totalMarkedDays: empAttendance.length,
                presentCount,
                lateCount,
                halfDayCount,
                absentCount,
                allowedGraceLimit,
                remainingGrace,
                activePenaltiesCount,
                penalties: empPenalties,
                penaltyStatus: lateCount > allowedGraceLimit ? "Exceeded Threshold" : "Good Standing"
            };
        });

        const totalEmployeesExceeding = employeeSummaries.filter(e => e.lateCount > allowedGraceLimit).length;
        const totalPenaltiesGenerated = allMonthlyPenalties.filter(p => p.isExceedingGrace).length;
        const totalPendingPenaltyAmount = allMonthlyPenalties
            .filter(p => p.status === "Applied" && p.isExceedingGrace && !p.isDeductedInPayroll)
            .reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
        const totalDeductedPenaltyAmount = allMonthlyPenalties
            .filter(p => p.isDeductedInPayroll)
            .reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
        const totalWaivedCount = allMonthlyPenalties.filter(p => p.status === "Waived").length;

        return res.status(200).json({
            success: true,
            month,
            year,
            allowedGraceLimit,
            policy,
            stats: {
                totalEmployees: employees.length,
                totalEmployeesExceeding,
                totalPenaltiesGenerated,
                totalPendingPenaltyAmount,
                totalDeductedPenaltyAmount,
                totalWaivedCount
            },
            tracking: employeeSummaries
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAdminLatePenalties = async (req, res) => {
    try {
        const { month, year, status, department, search } = req.query;
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
        const skip = (page - 1) * limit;

        const filter = {};
        if (month !== undefined && month !== "" && month !== "All") {
            const parsedMonth = parseStrictInt(month, { min: 1, max: 12 });
            if (parsedMonth === null) {
                return res.status(400).json({ success: false, message: "Month must be between 1 and 12" });
            }
            filter.month = parsedMonth;
        }
        if (year !== undefined && year !== "" && year !== "All") {
            const parsedYear = parseStrictInt(year, { min: 2000, max: 2100 });
            if (parsedYear === null) {
                return res.status(400).json({ success: false, message: "Year must be a valid 4-digit year" });
            }
            filter.year = parsedYear;
        }
        if (status && status !== "All") {
            if (status === "Deducted") {
                filter.isDeductedInPayroll = true;
            } else if (status === "Exceeded") {
                filter.isExceedingGrace = true;
                filter.status = "Applied";
            } else {
                filter.status = status;
            }
        }

        if ((typeof search === "string" && search.trim()) || (department && department !== "All")) {
            const empFilter = {};
            if (department && department !== "All") {
                if (!isValidObjectId(String(department))) {
                    return res.status(400).json({ success: false, message: "Invalid department ID" });
                }
                empFilter.department = department;
            }
            if (typeof search === "string" && search.trim()) {
                const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
                const matchingUsers = await User.find({
                    $or: [{ name: searchRegex }, { email: searchRegex }]
                }).select("_id").lean();
                const userIds = matchingUsers.map(u => u._id);

                empFilter.$or = [
                    { employeeId: searchRegex },
                    { userId: { $in: userIds } }
                ];
            }
            const matchingEmps = await Employee.find(empFilter).select("_id").lean();
            filter.employeeId = { $in: matchingEmps.map(e => e._id) };
        }

        const totalRecords = await LatePenalty.countDocuments(filter);
        const penalties = await LatePenalty.find(filter)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .populate("attendanceId")
            .populate("reviewedBy", "name email")
            .populate("payrollId", "month year paymentStatus paymentDate")
            .sort({ date: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        const allMatching = await LatePenalty.find(filter).lean();
        const totalAmount = allMatching.reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
        const pendingAmount = allMatching.filter(p => p.status === "Applied" && !p.isDeductedInPayroll).reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
        const deductedAmount = allMatching.filter(p => p.isDeductedInPayroll).reduce((sum, p) => sum + (p.penaltyAmount || 0), 0);
        const waivedCount = allMatching.filter(p => p.status === "Waived").length;

        let policy = await LatePolicy.findOne({ isActive: true });
        if (!policy) {
            policy = await LatePolicy.create({});
        }

        return res.status(200).json({
            success: true,
            penalties,
            policy,
            stats: {
                totalCount: totalRecords,
                totalAmount,
                pendingAmount,
                deductedAmount,
                waivedCount
            },
            pagination: {
                total: totalRecords,
                page,
                limit,
                totalPages: Math.ceil(totalRecords / limit) || 1
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const waivePenalty = async (req, res) => {
    try {
        const { id } = req.params;
        const { waiverReason } = req.body || {};

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid penalty ID"
            });
        }

        if (!waiverReason || typeof waiverReason !== "string" || !waiverReason.trim()) {
            return res.status(400).json({
                success: false,
                message: "A legitimate waiver reason is required for administrative auditing."
            });
        }

        const penalty = await LatePenalty.findById(id);
        if (!penalty) {
            return res.status(404).json({
                success: false,
                message: "Penalty record not found"
            });
        }

        if (penalty.isDeductedInPayroll) {
            const linkedPayroll = penalty.payrollId ? await Payroll.findById(penalty.payrollId) : null;
            if (!linkedPayroll || linkedPayroll.paymentStatus === "Paid") {
                return res.status(400).json({
                    success: false,
                    message: "Cannot waive a penalty that has already been finalized and deducted in payroll."
                });
            }

            // Unlink from pending/processing payroll and adjust totals before marking waived
            const deductedAmt = Number(penalty.penaltyAmount) || 0;
            linkedPayroll.lateDeductions = Math.max(0, Number(((linkedPayroll.lateDeductions || 0) - deductedAmt).toFixed(2)));
            linkedPayroll.deductions = Math.max(0, Number(((linkedPayroll.deductions || 0) - deductedAmt).toFixed(2)));
            linkedPayroll.netSalary = Math.max(0, Number(((linkedPayroll.grossSalary || 0) - linkedPayroll.deductions).toFixed(2)));
            await linkedPayroll.save();

            penalty.isDeductedInPayroll = false;
            penalty.payrollId = null;
            penalty.deductionDate = null;
        }

        penalty.status = "Waived";
        penalty.penaltyAmount = 0;
        penalty.waiverReason = waiverReason.trim();
        penalty.reviewedBy = req.user._id;
        penalty.reviewedAt = new Date();
        await penalty.save();

        return res.status(200).json({
            success: true,
            message: "Penalty waived successfully and recorded in audit log.",
            penalty
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getLatePolicy = async (req, res) => {
    try {
        let policy = await LatePolicy.findOne({ isActive: true });
        if (!policy) {
            policy = await LatePolicy.create({});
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

export const updateLatePolicy = async (req, res) => {
    try {
        const { workStartTime, graceCheckInTime, monthlyGraceLimit, penaltyType, penaltyAmount, description, isActive } = req.body;
        let policy = await LatePolicy.findOne({ isActive: true });
        if (!policy) {
            policy = new LatePolicy({});
        }

        if (monthlyGraceLimit !== undefined) {
            const limit = Number(monthlyGraceLimit);
            if (isNaN(limit) || limit < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Monthly grace limit must be a non-negative number."
                });
            }
            policy.monthlyGraceLimit = limit;
        }

        if (penaltyType !== undefined) {
            const validTypes = ["warning", "leave_deduction", "monetary_deduction", "attendance_deduction"];
            if (!validTypes.includes(penaltyType)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid penalty type. Must be one of: ${validTypes.join(", ")}`
                });
            }
            policy.penaltyType = penaltyType;
        }

        if (penaltyAmount !== undefined) {
            const amt = Number(penaltyAmount);
            if (isNaN(amt) || amt < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Penalty amount must be a non-negative number."
                });
            }
            policy.penaltyAmount = amt;
        }

        const effectiveType = penaltyType !== undefined ? penaltyType : policy.penaltyType;
        if (effectiveType === "monetary_deduction") {
            const effectiveAmount = penaltyAmount !== undefined ? Number(penaltyAmount) : policy.penaltyAmount;
            if (isNaN(effectiveAmount) || effectiveAmount <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "When monetary deduction is selected, a valid positive penalty amount is required."
                });
            }
        }

        if (workStartTime !== undefined) policy.workStartTime = String(workStartTime).trim();
        if (graceCheckInTime !== undefined) policy.graceCheckInTime = String(graceCheckInTime).trim();
        if (isActive !== undefined) policy.isActive = Boolean(isActive);
        if (description !== undefined) policy.description = String(description).trim();

        await policy.save();

        return res.status(200).json({
            success: true,
            message: "Attendance late check-in policy updated successfully",
            policy
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};