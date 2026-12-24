import Announcement from "../models/Announcement.js";
import Notification from "../models/Notification.js";
import mongoose from "mongoose";

export const getAnnouncements = async (req, res) => {
    try {
        const user = req.user;
        let filter = {};

        // Phase 4: Admin can see all, employee can only see "all" and "employees"
        if (user && user.role === "employee") {
            filter = { targetAudience: { $in: ["all", "employees"] } };
        }

        const announcements = await Announcement.find(filter)
            .populate("createdBy", "name email role")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            announcements
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const createAnnouncement = async (req, res) => {
    try {
        const { title, content, category = "General", targetAudience = "all" } = req.body || {};

        if (typeof title !== "string" || typeof content !== "string" || !title.trim() || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title and content are required"
            });
        }

        if (typeof category !== "string") {
            return res.status(400).json({
                success: false,
                message: "Category must be a string"
            });
        }

        if (typeof targetAudience !== "string") {
            return res.status(400).json({
                success: false,
                message: "targetAudience must be a string"
            });
        }

        const validAudiences = ["all", "employees", "admin"];
        const normalizedAudience = targetAudience.toLowerCase().trim();
        if (!validAudiences.includes(normalizedAudience)) {
            return res.status(400).json({
                success: false,
                message: "Invalid targetAudience. Must be 'all', 'employees', or 'admin'"
            });
        }

        const announcement = await Announcement.create({
            title: title.trim(),
            content: content.trim(),
            category: category.trim() || "General",
            targetAudience: normalizedAudience,
            createdBy: req.user._id
        });

        // Broadcast notification with targeted audience
        await Notification.create({
            recipient: null,
            targetAudience: normalizedAudience,
            title: `New Announcement: ${title.trim()}`,
            message: content.trim().substring(0, 100),
            type: "announcement",
            link: normalizedAudience === "admin" ? "/admin-dashboard" : "/employee-dashboard"
        });

        return res.status(201).json({
            success: true,
            message: "Announcement published successfully",
            announcement
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, category, targetAudience } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid announcement ID"
            });
        }

        const announcement = await Announcement.findById(id);
        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found"
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty"
                });
            }
            announcement.title = title.trim();
        }

        if (content !== undefined) {
            if (typeof content !== "string" || !content.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Content cannot be empty"
                });
            }
            announcement.content = content.trim();
        }

        if (category !== undefined) {
            if (typeof category !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Category must be a string"
                });
            }
            announcement.category = category.trim() || "General";
        }

        if (targetAudience !== undefined) {
            if (typeof targetAudience !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "targetAudience must be a string"
                });
            }
            const validAudiences = ["all", "employees", "admin"];
            const normalizedAudience = targetAudience.toLowerCase().trim();
            if (!validAudiences.includes(normalizedAudience)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid targetAudience. Must be 'all', 'employees', or 'admin'"
                });
            }
            announcement.targetAudience = normalizedAudience;
        }

        await announcement.save();

        return res.status(200).json({
            success: true,
            message: "Announcement updated successfully",
            announcement
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid announcement ID"
            });
        }

        const deleted = await Announcement.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Announcement deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
