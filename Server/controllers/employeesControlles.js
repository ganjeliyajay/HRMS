import multer from "multer";
import path from "path";
import fs from "fs";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

import Employee from "../models/Employees.js";
import User from "../models/Users.js";
import Counter from "../models/Counter.js";
import Salary from "../models/Salary.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Holiday from "../models/Holiday.js";
import Announcement from "../models/Announcement.js";
import Payroll from "../models/Payroll.js";
import Notification from "../models/Notification.js";
import { getISTStartOfDay, getISTEndOfDay, getISTStartOfMonth, getISTStartOfYear } from "../utils/timeZone.js";

// Ensure uploads directory exists
const uploadDir = "public/uploads";
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
});

const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const allowedExts = [".jpg", ".jpeg", ".png", ".webp"];

export const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (!allowedExts.includes(ext) || !allowedMimes.includes(file.mimetype.toLowerCase())) {
            return cb(new Error("Only safe image files (JPG, JPEG, PNG, WEBP) are allowed"), false);
        }
        cb(null, true);
    }
});

// Helper to generate next unique atomic EMP-ID
export const getNextEmployeeId = async (year = new Date().getFullYear()) => {
    const counterKey = `employeeId_${year}`;

    // Synchronize counter with max existing sequence if needed
    const existingEmployees = await Employee.find({
        employeeId: { $regex: `^EMP-${year}` }
    }).select("employeeId").lean();

    let maxSeq = 0;
    existingEmployees.forEach(emp => {
        if (emp.employeeId) {
            const numPart = parseInt(emp.employeeId.replace(`EMP-${year}`, ""), 10);
            if (!isNaN(numPart) && numPart > maxSeq) {
                maxSeq = numPart;
            }
        }
    });

    if (maxSeq > 0) {
        await Counter.findByIdAndUpdate(
            counterKey,
            { $max: { seq: maxSeq } },
            { upsert: true }
        );
    }

    let generatedId = null;
    while (!generatedId) {
        const counter = await Counter.findByIdAndUpdate(
            counterKey,
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        const candidateId = `EMP-${year}${String(counter.seq).padStart(5, "0")}`;
        const alreadyExists = await Employee.findOne({ employeeId: candidateId });
        if (!alreadyExists) {
            generatedId = candidateId;
        }
    }
    return generatedId;
};

export const addEmployees = async (req, res) => {
    let savedUser = null;
    let newEmployee = null;
    let savedSalary = null;
    let session = null;
    let useTransaction = false;

    try {
        // Check if database supports replica set transactions
        let isReplicaSet = false;
        try {
            const topologyType = mongoose.connection?.client?.topology?.description?.type;
            if (topologyType && (topologyType.includes("ReplicaSet") || topologyType.includes("Sharded"))) {
                isReplicaSet = true;
            }
        } catch {
            isReplicaSet = false;
        }

        if (isReplicaSet) {
            try {
                session = await mongoose.startSession();
                session.startTransaction();
                useTransaction = true;
            } catch {
                useTransaction = false;
                if (session) {
                    session.endSession();
                    session = null;
                }
            }
        }

        const {
            name,
            email,
            password,
            role = "employee",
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
            country
        } = req.body;

        if (
            !name?.trim() ||
            !email?.trim() ||
            !department ||
            !designation?.trim() ||
            salary === undefined ||
            !password?.trim()
        ) {
            if (useTransaction && session) await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Name, email, password, department, designation, and salary are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existUser = await User.findOne({ email: normalizedEmail });

        if (existUser) {
            if (useTransaction && session) await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "A user with this email already exists"
            });
        }

        const employeeId = await getNextEmployeeId();
        const hashedPassword = await bcrypt.hash(password, 10);
        const numericSalary = Number(salary) || 0;
        const basic = Math.round(numericSalary * 0.6);
        const allowances = Math.round(numericSalary * 0.4);

        if (useTransaction && session) {
            const userDocs = await User.create([{
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role,
                phone: phone || "",
                address: address || "",
                city: city || "",
                state: state || "",
                zip: zip || "",
                country: country || "",
                profileImage: req.file ? req.file.filename : ""
            }], { session });
            savedUser = userDocs[0];

            const empDocs = await Employee.create([{
                userId: savedUser._id,
                employeeId,
                dob: dob ? new Date(dob) : null,
                gender: gender || "Male",
                maritalStatus: maritalStatus || "Single",
                designation: designation.trim(),
                department,
                salary: numericSalary,
                status: "Active"
            }], { session });
            newEmployee = empDocs[0];

            const salDocs = await Salary.create([{
                employeeId: newEmployee._id,
                basicSalary: basic,
                allowances: allowances,
                deductions: 0,
                bonus: 0,
                overtime: 0,
                grossSalary: numericSalary,
                netSalary: numericSalary,
                effectiveFrom: new Date(),
                status: "active"
            }], { session });
            savedSalary = salDocs[0];

            await session.commitTransaction();
        } else {
            savedUser = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role,
                phone: phone || "",
                address: address || "",
                city: city || "",
                state: state || "",
                zip: zip || "",
                country: country || "",
                profileImage: req.file ? req.file.filename : ""
            });

            newEmployee = await Employee.create({
                userId: savedUser._id,
                employeeId,
                dob: dob ? new Date(dob) : null,
                gender: gender || "Male",
                maritalStatus: maritalStatus || "Single",
                designation: designation.trim(),
                department,
                salary: numericSalary,
                status: "Active"
            });

            savedSalary = await Salary.create({
                employeeId: newEmployee._id,
                basicSalary: basic,
                allowances: allowances,
                deductions: 0,
                bonus: 0,
                overtime: 0,
                grossSalary: numericSalary,
                netSalary: numericSalary,
                effectiveFrom: new Date(),
                status: "active"
            });
        }

        return res.status(201).json({
            success: true,
            message: "Employee created successfully",
            employee: newEmployee
        });
    } catch (error) {
        if (useTransaction && session) {
            try { await session.abortTransaction(); } catch (e) {}
        }
        // Compensating rollback for standalone MongoDB
        if (savedSalary?._id) await Salary.findByIdAndDelete(savedSalary._id);
        if (newEmployee?._id) await Employee.findByIdAndDelete(newEmployee._id);
        if (savedUser?._id) await User.findByIdAndDelete(savedUser._id);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    } finally {
        if (session) {
            session.endSession();
        }
    }
};

export const getEmployees = async (req, res) => {
    try {
        const { search, department } = req.query;

        let query = {};
        if (department && department !== "All") {
            query.department = department;
        }

        let employees = await Employee.find(query)
            .populate("userId", "name email role phone profileImage address city state zip country")
            .populate("department", "dep_name dep_description")
            .sort({ createdAt: -1 })
            .lean();

        // Clean out any orphaned records if user document was missing
        employees = employees.filter(emp => emp.userId);

        if (search) {
            const term = search.toLowerCase();
            employees = employees.filter(emp =>
                emp.userId?.name?.toLowerCase().includes(term) ||
                emp.employeeId?.toLowerCase().includes(term) ||
                emp.userId?.email?.toLowerCase().includes(term) ||
                emp.designation?.toLowerCase().includes(term)
            );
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
            .populate("userId", "name email role phone address city state zip country profileImage")
            .populate("department", "dep_name dep_description")
            .lean();

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        // Phase 3.1: Non-admins can only view their own employee profile
        if (req.user && req.user.role !== "admin") {
            if (!employee.userId || employee.userId._id.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: You can only view your own employee profile"
                });
            }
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
            designation,
            phone,
            address,
            city,
            state,
            zip,
            country,
            status
        } = req.body;

        if (employeeId && employeeId !== employee.employeeId) {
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
        }

        if (email) {
            const normalizedEmail = email.toLowerCase().trim();
            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: userId }
            });

            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "Email already exists"
                });
            }
        }

        // Update User model fields
        const userUpdateData = {};
        if (name) userUpdateData.name = name.trim();
        if (email) userUpdateData.email = email.toLowerCase().trim();
        if (role) userUpdateData.role = role;
        if (phone !== undefined) userUpdateData.phone = phone;
        if (address !== undefined) userUpdateData.address = address;
        if (city !== undefined) userUpdateData.city = city;
        if (state !== undefined) userUpdateData.state = state;
        if (zip !== undefined) userUpdateData.zip = zip;
        if (country !== undefined) userUpdateData.country = country;
        if (req.file) userUpdateData.profileImage = req.file.filename;

        await User.findByIdAndUpdate(userId, userUpdateData, { runValidators: true });

        // Update Employee model fields
        const employeeUpdateData = {};
        if (employeeId) employeeUpdateData.employeeId = employeeId;
        if (dob) employeeUpdateData.dob = new Date(dob);
        if (gender) employeeUpdateData.gender = gender;
        if (maritalStatus) employeeUpdateData.maritalStatus = maritalStatus;
        if (designation) employeeUpdateData.designation = designation;
        if (department) employeeUpdateData.department = department;
        if (status && ["Active", "Inactive", "Terminated"].includes(status)) employeeUpdateData.status = status;

        const newSalaryNum = salary !== undefined ? Number(salary) : undefined;
        if (newSalaryNum !== undefined && !isNaN(newSalaryNum)) {
            employeeUpdateData.salary = newSalaryNum;

            // If salary changed, update or create active Salary record
            if (newSalaryNum !== employee.salary) {
                await Salary.updateMany({ employeeId: id, status: "active" }, { status: "archived", effectiveTo: new Date() });
                const basic = Math.round(newSalaryNum * 0.6);
                const allowances = Math.round(newSalaryNum * 0.4);
                await Salary.create({
                    employeeId: id,
                    basicSalary: basic,
                    allowances: allowances,
                    deductions: 0,
                    bonus: 0,
                    overtime: 0,
                    grossSalary: newSalaryNum,
                    netSalary: newSalaryNum,
                    effectiveFrom: new Date(),
                    status: "active"
                });
            }
        }

        const updatedEmployee = await Employee.findByIdAndUpdate(id, employeeUpdateData, { new: true, runValidators: true })
            .populate("userId", "name email role phone profileImage address city state zip country")
            .populate("department", "dep_name dep_description");

        return res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            employee: updatedEmployee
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

        // Phase 18 & 19: Financial audit preservation
        const hasPayroll = await Payroll.exists({ employeeId: id });
        if (hasPayroll) {
            employee.status = "Terminated";
            await employee.save();

            await Salary.updateMany(
                { employeeId: id, status: "active" },
                { status: "archived", effectiveTo: new Date() }
            );

            return res.status(200).json({
                success: true,
                message: "Employee status updated to Terminated. Historical payroll records preserved for audit compliance."
            });
        }

        // Clean up all related records if no financial payroll history exists
        await Promise.all([
            User.findByIdAndDelete(employee.userId),
            Employee.findByIdAndDelete(id),
            Salary.deleteMany({ employeeId: id }),
            Attendance.deleteMany({ employeeId: id }),
            Leave.deleteMany({ employeeId: id }),
            Notification.deleteMany({ recipient: employee.userId })
        ]);

        return res.status(200).json({
            success: true,
            message: "Employee and associated records deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==========================================
// EMPLOYEE PROFILE & AUTH SELF APIS
// ==========================================

export const getMyProfile = async (req, res) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id })
            .populate("userId", "-password -__v")
            .populate("department", "dep_name dep_description")
            .lean();

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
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

export const updateMyProfile = async (req, res) => {
    try {
        const user = req.user;
        const { name, phone, address, city, state, zip, country } = req.body;

        const updateData = {};
        if (name?.trim()) updateData.name = name.trim();
        if (phone !== undefined) updateData.phone = phone;
        if (address !== undefined) updateData.address = address;
        if (city !== undefined) updateData.city = city;
        if (state !== undefined) updateData.state = state;
        if (zip !== undefined) updateData.zip = zip;
        if (country !== undefined) updateData.country = country;
        if (req.file) updateData.profileImage = req.file.filename;

        // Employees cannot modify their own role or salary
        const updatedUser = await User.findByIdAndUpdate(user._id, updateData, { new: true }).select("-password");

        const employee = await Employee.findOne({ userId: user._id })
            .populate("userId", "-password -__v")
            .populate("department", "dep_name dep_description")
            .lean();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            employee,
            user: updatedUser
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const changeMyPassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long"
            });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==========================================
// EMPLOYEE DASHBOARD STATS API
// ==========================================

export const getEmployeeDashboard = async (req, res) => {
    try {
        const user = req.user;
        const employee = await Employee.findOne({ userId: user._id }).populate("department");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        const startOfDay = getISTStartOfDay();
        const endOfDay = getISTEndOfDay();

        // 1. Today's attendance
        const todayAttendance = await Attendance.findOne({
            employeeId: employee._id,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        // 2. Total working hours this month in IST
        const startOfMonth = getISTStartOfMonth();
        const monthlyAttendance = await Attendance.find({
            employeeId: employee._id,
            date: { $gte: startOfMonth }
        });

        const loggedHoursThisMonth = monthlyAttendance.reduce((acc, curr) => acc + (Number(curr.workingHours) || 0), 0);

        // 3. Dynamic Leave Balance: 24 days total per year in IST
        const startOfYear = getISTStartOfYear();
        const approvedLeaves = await Leave.find({
            employeeId: employee._id,
            status: "Approved",
            startDate: { $gte: startOfYear }
        });

        const usedDays = approvedLeaves.reduce((acc, curr) => acc + (Number(curr.totalDays) || 0), 0);
        const pendingLeavesCount = await Leave.countDocuments({
            employeeId: employee._id,
            status: "Pending"
        });

        const totalLeaveEntitlement = 24;
        const remainingLeaves = Math.max(0, totalLeaveEntitlement - usedDays);

        // 4. Recent leaves
        const recentLeaves = await Leave.find({ employeeId: employee._id })
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        // 5. Active announcements
        const announcements = await Announcement.find({
            $or: [{ targetAudience: "all" }, { targetAudience: "employees" }]
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        // 6. Upcoming holidays
        const upcomingHolidays = await Holiday.find({
            date: { $gte: startOfDay }
        })
            .sort({ date: 1 })
            .limit(4)
            .lean();

        // 7. Next Estimated Paycheck
        const activeSalary = await Salary.findOne({ employeeId: employee._id, status: "active" });
        const estimatedPaycheck = activeSalary ? activeSalary.netSalary : (employee.salary || 0);

        return res.status(200).json({
            success: true,
            dashboard: {
                employee: {
                    _id: employee._id,
                    name: user.name,
                    designation: employee.designation,
                    department: employee.department?.dep_name || "General",
                    salary: employee.salary
                },
                todayAttendance: todayAttendance ? {
                    isClockedIn: !!todayAttendance.checkIn && !todayAttendance.checkOut,
                    isClockedOut: !!todayAttendance.checkOut,
                    checkIn: todayAttendance.checkIn,
                    checkOut: todayAttendance.checkOut,
                    workingHours: todayAttendance.workingHours || 0,
                    status: todayAttendance.status
                } : {
                    isClockedIn: false,
                    isClockedOut: false,
                    checkIn: null,
                    checkOut: null,
                    workingHours: 0,
                    status: "not_marked"
                },
                loggedHoursThisMonth: Number(loggedHoursThisMonth.toFixed(1)),
                leaveBalance: {
                    remaining: remainingLeaves,
                    total: totalLeaveEntitlement,
                    used: usedDays,
                    pending: pendingLeavesCount
                },
                estimatedPaycheck,
                recentLeaves,
                announcements,
                upcomingHolidays
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
