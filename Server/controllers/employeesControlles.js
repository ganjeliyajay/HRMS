import multer from "multer"
import path from "path"
import bcrypt from 'bcrypt'
import Employee from "../models/Employees.js"
import User from "../models/Users.js"
import mongoose from "mongoose"

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads')
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname))
    }
})
export const upload = multer({ storage: storage })

export const addEmployees = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            phone,
            dob,
            gender,
            maritalStatus,
            designation,
            department,
            salary,
            address,
            city,
            state,
            zip,
            country,
            profileImage
        } = req.body;

        if (
            !name ||
            !email ||
            !department ||
            !designation ||
            !salary ||
            !password ||
            !role
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields are mandatory"
            });
        }

        const existUser = await User.findOne({ email });

        if (existUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        const lastEmployee = await Employee.findOne()
            .sort({ createdAt: -1 })
            .select("employeeId");

        let employeeId;

        if (!lastEmployee) {
            employeeId = `EMP-${new Date().getFullYear()}00001`;
        } else {
            const lastNumber = parseInt(
                lastEmployee.employeeId.slice(-5),
                10
            );

            employeeId = `EMP-${new Date().getFullYear()}${String(
                lastNumber + 1
            ).padStart(5, "0")}`;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const savedUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role,

            phone,
            address,
            city,
            state,
            zip,
            country,

            profileImage: req.file ? req.file.filename : ""
        });

        await Employee.create({
            userId: savedUser._id,
            employeeId,
            dob,
            gender,
            maritalStatus,
            designation,
            department,
            salary
        });

        return res.status(201).json({
            success: true,
            message: "Employee added successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find()
            .populate(
                "userId",
                "name email role phone profileImage"
            )
            .populate(
                "department",
                "dep_name dep_description"
            )
            .sort({ createdAt: -1 })
            .lean();

        if (!employees.length) {
            return res.status(200).json({
                success: true,
                message: "No employees found",
                employees: []
            });
        }

        return res.status(200).json({
            success: true,
            employees
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        const employee = await Employee.findById(id)
            .populate(
                "userId",
                "name email role phone profileImage"
            )
            .populate(
                "department",
                "dep_name dep_description"
            )
            .lean();

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        const employee = await Employee.findById(id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const userId = employee.userId;

        const {
            name,
            email,
            dob,
            gender,
            maritalStatus,
            employeeId,
            department,
            salary,
            role,
            designation
        } = req.body;

        const existingEmployee = await Employee.findOne({
            employeeId,
            _id: { $ne: id }
        });

        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: "Employee ID already exists"
            });
        }

        const existingUser = await User.findOne({
            email,
            _id: { $ne: userId }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already exists"
            });
        }

        await User.findByIdAndUpdate(
            userId,
            {
                name,
                email,
                role,
                ...(req.file && { profileImage: req.file.filename })
            },
            {
                new: true,
                runValidators: true
            }
        );

        await Employee.findByIdAndUpdate(
            id,
            {
                employeeId,
                dob,
                gender,
                maritalStatus,
                designation,
                department,
                salary
            },
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Employee updated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        const employee = await Employee.findById(id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        await User.findByIdAndDelete(employee.userId);
        await Employee.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Employee deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


/// Employee APIs
export const getEmployeeDashboard = async (req, res) => { }
export const getMyProfile = async (req, res) => {
    try {

        const employee = await Employee.findOne({
            userId: req.user._id
        })
            .populate("userId", "-password -__v")
            .populate("department", "-__v")
            .lean();

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

