import Holiday from "../models/Holiday.js";
import mongoose from "mongoose";

export const getHolidays = async (req, res) => {
    try {
        // Phase 6: Pure read operation - do NOT mutate DB on GET
        const holidays = await Holiday.find().sort({ date: 1 }).lean();

        return res.status(200).json({
            success: true,
            holidays
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const createHoliday = async (req, res) => {
    try {
        const { name, date, description = "", isOptional = false } = req.body;

        if (!name?.trim() || !date) {
            return res.status(400).json({
                success: false,
                message: "Holiday name and date are required"
            });
        }

        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid holiday date"
            });
        }

        // Duplicate check (same name or same date)
        const startOfDay = new Date(parsedDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(parsedDate);
        endOfDay.setHours(23, 59, 59, 999);

        const existingHoliday = await Holiday.findOne({
            $or: [
                { name: { $regex: new RegExp(`^${name.trim()}$`, "i") } },
                { date: { $gte: startOfDay, $lte: endOfDay } }
            ]
        });

        if (existingHoliday) {
            return res.status(409).json({
                success: false,
                message: existingHoliday.name.toLowerCase() === name.trim().toLowerCase()
                    ? `A holiday named '${name.trim()}' already exists`
                    : "A holiday is already scheduled on this date"
            });
        }

        const holiday = await Holiday.create({
            name: name.trim(),
            date: parsedDate,
            description: description.trim(),
            isOptional: Boolean(isOptional)
        });

        return res.status(201).json({
            success: true,
            message: "Holiday added successfully",
            holiday
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateHoliday = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, date, description, isOptional } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid holiday ID"
            });
        }

        const holiday = await Holiday.findById(id);
        if (!holiday) {
            return res.status(404).json({
                success: false,
                message: "Holiday not found"
            });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Holiday name cannot be empty"
                });
            }
            // Duplicate check against other holidays
            const existingName = await Holiday.findOne({
                _id: { $ne: id },
                name: { $regex: new RegExp(`^${name.trim()}$`, "i") }
            });
            if (existingName) {
                return res.status(409).json({
                    success: false,
                    message: `A holiday named '${name.trim()}' already exists`
                });
            }
            holiday.name = name.trim();
        }

        if (date !== undefined) {
            const parsedDate = new Date(date);
            if (isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid holiday date"
                });
            }

            const startOfDay = new Date(parsedDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(parsedDate);
            endOfDay.setHours(23, 59, 59, 999);

            const existingDate = await Holiday.findOne({
                _id: { $ne: id },
                date: { $gte: startOfDay, $lte: endOfDay }
            });
            if (existingDate) {
                return res.status(409).json({
                    success: false,
                    message: "Another holiday is already scheduled on this date"
                });
            }
            holiday.date = parsedDate;
        }

        if (description !== undefined) {
            holiday.description = description.trim();
        }

        if (isOptional !== undefined) {
            holiday.isOptional = Boolean(isOptional);
        }

        await holiday.save();

        return res.status(200).json({
            success: true,
            message: "Holiday updated successfully",
            holiday
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteHoliday = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid holiday ID"
            });
        }

        const deleted = await Holiday.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Holiday not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Holiday deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
