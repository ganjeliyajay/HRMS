import Notification from "../models/Notification.js";
import mongoose from "mongoose";

export const getMyNotifications = async (req, res) => {
    try {
        const userId = req.user._id;
        const userRole = req.user.role;

        // Role-appropriate audience filter
        const audienceFilter = userRole === "admin"
            ? ["all", "admin"]
            : ["all", "employees"];

        const baseQuery = {
            $or: [
                { recipient: userId },
                { recipient: null, targetAudience: { $in: audienceFilter } }
            ]
        };

        const [notifications, unreadCount] = await Promise.all([
            Notification.find(baseQuery)
                .sort({ createdAt: -1 })
                .limit(50)
                .lean(),
            Notification.countDocuments({
                $or: [
                    { recipient: userId, isRead: false },
                    {
                        recipient: null,
                        targetAudience: { $in: audienceFilter },
                        readBy: { $ne: userId }
                    }
                ]
            })
        ]);

        // Calculate unread status per-user
        const formattedNotifications = notifications.map(n => {
            let isUserRead = false;
            if (n.recipient) {
                isUserRead = Boolean(n.isRead);
            } else {
                isUserRead = Array.isArray(n.readBy) && n.readBy.some(id => id.toString() === userId.toString());
            }
            return {
                ...n,
                isRead: isUserRead
            };
        });

        return res.status(200).json({
            success: true,
            notifications: formattedNotifications,
            unreadCount
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        const notification = await Notification.findById(id);
        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        // Phase 3.7: Ownership validation
        if (notification.recipient) {
            if (notification.recipient.toString() !== userId.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You cannot modify another user's notification"
                });
            }
            notification.isRead = true;
            await notification.save();
        } else {
            // Validate broadcast target audience against user's role
            const allowedAudiences = req.user.role === "admin"
                ? ["all", "admin"]
                : ["all", "employees"];

            if (!allowedAudiences.includes(notification.targetAudience)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You cannot access notifications outside your target audience"
                });
            }

            // Broadcast notification: add user to readBy array without mutating state for other users
            await Notification.findByIdAndUpdate(id, {
                $addToSet: { readBy: userId }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user._id;
        const userRole = req.user.role;

        const audienceFilter = userRole === "admin"
            ? ["all", "admin"]
            : ["all", "employees"];

        // 1. Mark all personal unread notifications
        await Notification.updateMany(
            { recipient: userId, isRead: false },
            { isRead: true }
        );

        // 2. Add user to readBy for all applicable unread broadcast notifications
        await Notification.updateMany(
            {
                recipient: null,
                targetAudience: { $in: audienceFilter },
                readBy: { $ne: userId }
            },
            { $addToSet: { readBy: userId } }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
