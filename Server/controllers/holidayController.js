import Holiday from "../models/Holiday.js";
import mongoose from "mongoose";
import { normalizeToISTMidnight, getISTStartOfDay, getISTEndOfDay, parseBooleanStrict } from "../utils/timeZone.js";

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
        const { name, date, description = "", isOptional = false } = req.body || {};

        if (typeof name !== "string" || !name.trim() || !date) {
            return res.status(400).json({
                success: false,
                message: "Holiday name and date are required"
            });
        }

        if (typeof description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Holiday description must be a string"
            });
        }

        const normalizedDate = normalizeToISTMidnight(date);
        if (!normalizedDate || isNaN(normalizedDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid holiday date"
            });
        }

        // Duplicate check (same name or same date in IST)
        const startOfDay = getISTStartOfDay(normalizedDate);
        const endOfDay = getISTEndOfDay(normalizedDate);
        const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const existingHoliday = await Holiday.findOne({
            $or: [
                { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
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
            date: normalizedDate,
            description: description.trim(),
            isOptional: parseBooleanStrict(isOptional, false)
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
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Holiday name cannot be empty"
                });
            }
            // Duplicate check against other holidays
            const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const existingName = await Holiday.findOne({
                _id: { $ne: id },
                name: { $regex: new RegExp(`^${escapedName}$`, "i") }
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
            const normalizedDate = normalizeToISTMidnight(date);
            if (!normalizedDate || isNaN(normalizedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid holiday date"
                });
            }

            const startOfDay = getISTStartOfDay(normalizedDate);
            const endOfDay = getISTEndOfDay(normalizedDate);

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
            holiday.date = normalizedDate;
        }

        if (description !== undefined) {
            if (typeof description !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Holiday description must be a string"
                });
            }
            holiday.description = description.trim();
        }

        if (isOptional !== undefined) {
            holiday.isOptional = parseBooleanStrict(isOptional, false);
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
