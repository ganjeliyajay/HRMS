import Department from "../models/Department.js"
import mongoose from "mongoose";
import Employee from "../models/Employees.js"
import { escapeRegex } from "../utils/validation.js";


export const addDepartment = async (req, res) => {
    try {

        const { dep_name, dep_description } = req.body || {};

        if (!dep_name || typeof dep_name !== "string" || !dep_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Department name is required"
            });
        }

        const existingDepartment = await Department.findOne({
            dep_name: { $regex: new RegExp(`^${escapeRegex(dep_name.trim())}$`, "i") }
        });

        if (existingDepartment) {
            return res.status(400).json({
                success: false,
                message: "Department already exists"
            });
        }

        const department = await Department.create({
            dep_name: dep_name.trim(),
            dep_description: typeof dep_description === "string" ? dep_description.trim() : (dep_description || "")
        });

        return res.status(201).json({
            success: true,
            department
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Department already exists"
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getDepartment = async (req, res) => {
    try {

        const department = await Department.find()
            .sort({ createdAt: -1 })
            .lean();

        if (!department.length) {
            return res.status(200).json({
                success: true,
                message: "No departments found",
                department: []
            });
        }

        return res.status(200).json({
            success: true,
            department
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getDepartmentById = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid department ID"
            });
        }

        const department = await Department.findById(id).lean();

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found"
            });
        }

        return res.status(200).json({
            success: true,
            department
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { dep_name, dep_description } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid department ID"
            });
        }

        if (!dep_name || typeof dep_name !== "string" || !dep_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Department name is required"
            });
        }

        const existingDepartment = await Department.findOne({
            dep_name: { $regex: new RegExp(`^${escapeRegex(dep_name.trim())}$`, "i") },
            _id: { $ne: id }
        });

        if (existingDepartment) {
            return res.status(400).json({
                success: false,
                message: "Department already exists"
            });
        }

        const department = await Department.findByIdAndUpdate(
            id,
            {
                dep_name: dep_name.trim(),
                dep_description: typeof dep_description === "string" ? dep_description.trim() : (dep_description || "")
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found"
            });
        }

        return res.status(200).json({
            success: true,
            department
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Department already exists"
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid department ID"
            });
        }

        const employeeExists = await Employee.exists({
            department: id
        });
        if (employeeExists) {
            return res.status(400).json({
                success: false,
                message: "Department is assigned to employees"
            });
        }

        const department = await Department.findByIdAndDelete(id);

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Department deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};