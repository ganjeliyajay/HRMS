import Leave from "../models/Leave.js";
import Employee from "../models/Employees.js";
import Notification from "../models/Notification.js";
import { getISTStartOfYear } from "../utils/timeZone.js";

export const applyLeave = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const { leaveType, startDate, endDate, reason } = req.body;

        if (!leaveType || !startDate || !endDate || !reason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Leave type, start date, end date, and reason are required"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid start or end date"
            });
        }

        if (end < start) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be earlier than start date"
            });
        }

        const VALID_LEAVE_TYPES = ["Sick Leave", "Casual Leave", "Paid Leave", "Unpaid Leave"];
        if (!VALID_LEAVE_TYPES.includes(leaveType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid leave type. Allowed types: ${VALID_LEAVE_TYPES.join(", ")}`
            });
        }

        // Authoritative backend totalDays calculation (inclusive of start and end day)
        const diffMs = end.getTime() - start.getTime();
        const totalDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);

        // Overlapping leave check for Pending or Approved leaves
        const overlapping = await Leave.findOne({
            employeeId: employee._id,
            status: { $in: ["Pending", "Approved"] },
            startDate: { $lte: end },
            endDate: { $gte: start }
        });

        if (overlapping) {
            return res.status(400).json({
                success: false,
                message: `You already have an active (${overlapping.status.toLowerCase()}) leave overlapping with this date range.`
            });
        }

        // Leave quota validation (default 24 days per year in IST)
        const startOfYear = getISTStartOfYear(start);
        const approvedLeaves = await Leave.find({
            employeeId: employee._id,
            status: "Approved",
            startDate: { $gte: startOfYear }
        });

        const usedDays = approvedLeaves.reduce((sum, l) => sum + (Number(l.totalDays) || 0), 0);
        const totalQuota = 24;
        const remaining = Math.max(0, totalQuota - usedDays);

        if (totalDays > remaining) {
            return res.status(400).json({
                success: false,
                message: `Insufficient leave balance. You requested ${totalDays} day(s) but only have ${remaining} day(s) remaining.`
            });
        }

        const newLeave = await Leave.create({
            employeeId: employee._id,
            leaveType,
            startDate: start,
            endDate: end,
            totalDays,
            reason: reason.trim(),
            status: "Pending"
        });

        // Create admin notification targeted strictly to admins
        await Notification.create({
            recipient: null,
            targetAudience: "admin",
            title: "New Leave Application",
            message: `${user.name} submitted a ${leaveType} application for ${totalDays} day(s).`,
            type: "leave",
            link: "/admin-dashboard/leaves"
        });

        return res.status(201).json({
            success: true,
            message: "Leave application submitted successfully",
            leave: newLeave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyLeaves = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const leaves = await Leave.find({ employeeId: employee._id })
            .sort({ createdAt: -1 })
            .lean();

        // Calculate dynamic leave balance for current year
        const currentYear = new Date().getFullYear();
        const startOfYear = new Date(currentYear, 0, 1);

        const approvedLeaves = leaves.filter(l =>
            l.status === "Approved" && new Date(l.startDate) >= startOfYear
        );

        const usedDays = approvedLeaves.reduce((sum, l) => sum + (Number(l.totalDays) || 0), 0);
        const pendingCount = leaves.filter(l => l.status === "Pending").length;
        const totalEntitlement = 24;
        const remainingDays = Math.max(0, totalEntitlement - usedDays);

        return res.status(200).json({
            success: true,
            leaves,
            leaveBalance: {
                total: totalEntitlement,
                used: usedDays,
                remaining: remainingDays,
                pending: pendingCount
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllLeaves = async (req, res) => {
    try {
        const { status, leaveType, department, search } = req.query;

        let query = {};
        if (status && status !== "All") {
            query.status = status;
        }
        if (leaveType && leaveType !== "All") {
            query.leaveType = leaveType;
        }

        let leaves = await Leave.find(query)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 })
            .lean();

        // Filter out orphaned records
        leaves = leaves.filter(l => l.employeeId && l.employeeId.userId);

        if (department && department !== "All") {
            leaves = leaves.filter(l => l.employeeId?.department?.dep_name === department || l.employeeId?.department?._id?.toString() === department);
        }

        if (search) {
            const queryTerm = search.toLowerCase();
            leaves = leaves.filter(l => {
                const name = l.employeeId?.userId?.name?.toLowerCase() || "";
                const empId = l.employeeId?.employeeId?.toLowerCase() || "";
                const email = l.employeeId?.userId?.email?.toLowerCase() || "";
                const desig = l.employeeId?.designation?.toLowerCase() || "";
                return name.includes(queryTerm) || empId.includes(queryTerm) || email.includes(queryTerm) || desig.includes(queryTerm);
            });
        }

        return res.status(200).json({
            success: true,
            leaves
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getLeaveById = async (req, res) => {
    try {
        const { id } = req.params;
        const leave = await Leave.findById(id)
            .populate({
                path: "employeeId",
                populate: [
                    { path: "userId", select: "name email role profileImage" },
                    { path: "department", select: "dep_name" }
                ]
            })
            .populate("reviewedBy", "name email");

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave application not found"
            });
        }

        return res.status(200).json({
            success: true,
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const approveLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminComment } = req.body;

        const leave = await Leave.findById(id).populate({
            path: "employeeId",
            populate: { path: "userId", select: "name email _id" }
        });

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave application not found"
            });
        }

        // Phase 13: Invalid status transitions must be blocked
        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot approve leave with status '${leave.status}'. Only pending leaves can be approved.`
            });
        }

        leave.status = "Approved";
        if (adminComment !== undefined) leave.adminComment = adminComment.trim();
        leave.reviewedBy = req.user._id;
        leave.reviewedAt = new Date();

        await leave.save();

        // Create notification for employee
        if (leave.employeeId?.userId?._id) {
            await Notification.create({
                recipient: leave.employeeId.userId._id,
                title: "Leave Approved",
                message: `Your leave application from ${new Date(leave.startDate).toLocaleDateString()} has been approved.`,
                type: "leave",
                link: "/employee-dashboard/leaves"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Leave approved successfully",
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const rejectLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminComment } = req.body;

        const leave = await Leave.findById(id).populate({
            path: "employeeId",
            populate: { path: "userId", select: "name email _id" }
        });

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave application not found"
            });
        }

        // Phase 13: Invalid status transitions must be blocked
        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot reject leave with status '${leave.status}'. Only pending leaves can be rejected.`
            });
        }

        leave.status = "Rejected";
        if (adminComment !== undefined) leave.adminComment = adminComment.trim();
        leave.reviewedBy = req.user._id;
        leave.reviewedAt = new Date();

        await leave.save();

        // Create notification for employee
        if (leave.employeeId?.userId?._id) {
            await Notification.create({
                recipient: leave.employeeId.userId._id,
                title: "Leave Rejected",
                message: `Your leave application from ${new Date(leave.startDate).toLocaleDateString()} was rejected.${adminComment ? " Reason: " + adminComment : ""}`,
                type: "leave",
                link: "/employee-dashboard/leaves"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Leave rejected successfully",
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const cancelLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const leave = await Leave.findOne({ _id: id, employeeId: employee._id });
        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave record not found or not owned by you"
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel a leave with status '${leave.status}'. Only pending leaves can be cancelled.`
            });
        }

        leave.status = "Cancelled";
        await leave.save();

        return res.status(200).json({
            success: true,
            message: "Leave cancelled successfully",
            leave
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
