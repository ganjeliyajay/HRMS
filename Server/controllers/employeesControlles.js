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
import LatePenalty from "../models/LatePenalty.js";
import Department from "../models/Department.js";
import ExcessLeaveDeduction from "../models/ExcessLeaveDeduction.js";
import { getISTStartOfDay, getISTEndOfDay, getISTStartOfMonth, getISTStartOfYear, getISTMonthAndYear, formatHolidayItem } from "../utils/timeZone.js";
import { isValidObjectId } from "../utils/validation.js";
import { calculateEmployeeLeaveBalances } from "../utils/leaveCalculations.js";
import { calculateEmployeeLateSummary } from "./AttendanceController.js";
import {
    CLOUDINARY_FOLDERS,
    deleteFromCloudinary,
    rollbackUploadedImage,
    uploadImageFileToCloudinary
} from "../middleware/upload.js";

/**
 * Deletes an old Cloudinary image only if no other User document references the same publicId.
 */
const cleanupUnusedUserImage = async (publicId, excludeUserId = null) => {
    if (!publicId) return;
    const query = excludeUserId
        ? { _id: { $ne: excludeUserId }, "image.publicId": publicId }
        : { "image.publicId": publicId };

    const isShared = await User.exists(query);
    if (!isShared) {
        await deleteFromCloudinary(publicId);
    }
};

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
    let uploadedImage = null;
    let session = null;
    let useTransaction = false;

    try {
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
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            !department ||
            typeof designation !== "string" || !designation.trim() ||
            salary === undefined || salary === "" ||
            typeof password !== "string" || !password.trim()
        ) {
            if (useTransaction && session) await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Name, email, password, department, designation, and salary are required"
            });
        }

        const numericSalary = Number(salary);
        if (!Number.isFinite(numericSalary) || numericSalary < 0) {
            if (useTransaction && session) await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Salary must be a valid non-negative number"
            });
        }

        if (!isValidObjectId(String(department))) {
            if (useTransaction && session) await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Invalid department ID"
            });
        }

        const deptExists = await Department.exists({ _id: department });
        if (!deptExists) {
            if (useTransaction && session) await session.abortTransaction();
            return res.status(404).json({
                success: false,
                message: "Selected department does not exist"
            });
        }

        if (dob) {
            const parsedDob = new Date(dob);
            if (isNaN(parsedDob.getTime())) {
                if (useTransaction && session) await session.abortTransaction();
                return res.status(400).json({
                    success: false,
                    message: "Invalid date of birth"
                });
            }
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

        if (req.file) {
            uploadedImage = await uploadImageFileToCloudinary(req.file, {
                folder: CLOUDINARY_FOLDERS.EMPLOYEES
            });
        }

        const employeeId = await getNextEmployeeId();
        const hashedPassword = await bcrypt.hash(password, 10);
        const basic = Math.round(numericSalary * 0.6);
        const allowances = Math.round(numericSalary * 0.4);
        const imagePayload = uploadedImage
            ? { url: uploadedImage.url, publicId: uploadedImage.publicId }
            : { url: "", publicId: "" };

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
                profileImage: uploadedImage ? uploadedImage.url : "",
                image: imagePayload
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
                profileImage: uploadedImage ? uploadedImage.url : "",
                image: imagePayload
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
        if (savedSalary?._id) await Salary.findByIdAndDelete(savedSalary._id);
        if (newEmployee?._id) await Employee.findByIdAndDelete(newEmployee._id);
        if (savedUser?._id) await User.findByIdAndDelete(savedUser._id);
        await rollbackUploadedImage(uploadedImage);

        return res.status(error.status || 500).json({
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
            if (!isValidObjectId(String(department))) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid department ID"
                });
            }
            query.department = department;
        }

        let employees = await Employee.find(query)
            .populate("userId", "name email role phone profileImage image address city state zip country")
            .populate("department", "dep_name dep_description")
            .sort({ createdAt: -1 })
            .lean();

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
            .populate("userId", "name email role phone address city state zip country profileImage image")
            .populate("department", "dep_name dep_description")
            .lean();

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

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
    let uploadedImage = null;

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

        if (name !== undefined && (typeof name !== "string" || !name.trim())) {
            return res.status(400).json({
                success: false,
                message: "Name must be a non-empty string"
            });
        }

        if (email !== undefined && (typeof email !== "string" || !email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Email must be a non-empty string"
            });
        }

        if (role !== undefined && !["admin", "employee"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Must be 'admin' or 'employee'"
            });
        }

        if (department !== undefined && department !== "") {
            if (!isValidObjectId(String(department))) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid department ID"
                });
            }
            const deptExists = await Department.exists({ _id: department });
            if (!deptExists) {
                return res.status(404).json({
                    success: false,
                    message: "Selected department does not exist"
                });
            }
        }

        if (dob !== undefined && dob !== null && dob !== "") {
            const parsedDob = new Date(dob);
            if (isNaN(parsedDob.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date of birth"
                });
            }
        }

        let newSalaryNum;
        if (salary !== undefined && salary !== "") {
            newSalaryNum = Number(salary);
            if (!Number.isFinite(newSalaryNum) || newSalaryNum < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Salary must be a valid non-negative number"
                });
            }
        }

        if (status !== undefined && !["Active", "Inactive", "Terminated"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee status"
            });
        }

        const existingUserRecord = await User.findById(userId).select("image").lean();
        const previousPublicId = existingUserRecord?.image?.publicId || "";

        if (req.file) {
            uploadedImage = await uploadImageFileToCloudinary(req.file, {
                folder: CLOUDINARY_FOLDERS.EMPLOYEES
            });
        }

        // Update User model fields (after all input validation passes)
        const userUpdateData = {};
        if (name) userUpdateData.name = name.trim();
        if (email) userUpdateData.email = email.toLowerCase().trim();
        if (role) userUpdateData.role = role;
        if (phone !== undefined && typeof phone === "string") userUpdateData.phone = phone;
        if (address !== undefined && typeof address === "string") userUpdateData.address = address;
        if (city !== undefined && typeof city === "string") userUpdateData.city = city;
        if (state !== undefined && typeof state === "string") userUpdateData.state = state;
        if (zip !== undefined && typeof zip === "string") userUpdateData.zip = zip;
        if (country !== undefined && typeof country === "string") userUpdateData.country = country;
        if (uploadedImage) {
            userUpdateData.profileImage = uploadedImage.url;
            userUpdateData.image = {
                url: uploadedImage.url,
                publicId: uploadedImage.publicId
            };
        }

        await User.findByIdAndUpdate(userId, userUpdateData, { runValidators: true });

        // Update Employee model fields
        const employeeUpdateData = {};
        if (employeeId) employeeUpdateData.employeeId = employeeId;
        if (dob) employeeUpdateData.dob = new Date(dob);
        if (gender) employeeUpdateData.gender = gender;
        if (maritalStatus) employeeUpdateData.maritalStatus = maritalStatus;
        if (designation && typeof designation === "string") employeeUpdateData.designation = designation.trim();
        if (department) employeeUpdateData.department = department;
        if (status && ["Active", "Inactive", "Terminated"].includes(status)) employeeUpdateData.status = status;

        if (newSalaryNum !== undefined) {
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
            .populate("userId", "name email role phone profileImage image address city state zip country")
            .populate("department", "dep_name dep_description");

        if (uploadedImage && previousPublicId && previousPublicId !== uploadedImage.publicId) {
            await cleanupUnusedUserImage(previousPublicId, userId);
        }

        return res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            employee: updatedEmployee
        });
    } catch (error) {
        await rollbackUploadedImage(uploadedImage);
        return res.status(error.status || 500).json({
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

        const userRecord = await User.findById(employee.userId).select("image").lean();
        const publicIdToDelete = userRecord?.image?.publicId || "";

        // Clean up all related records if no financial payroll history exists
        await Promise.all([
            User.findByIdAndDelete(employee.userId),
            Employee.findByIdAndDelete(id),
            Salary.deleteMany({ employeeId: id }),
            Attendance.deleteMany({ employeeId: id }),
            Leave.deleteMany({ employeeId: id }),
            LatePenalty.deleteMany({ employeeId: id }),
            ExcessLeaveDeduction.deleteMany({ employeeId: id }),
            Notification.deleteMany({ recipient: employee.userId })
        ]);

        if (publicIdToDelete) {
            await cleanupUnusedUserImage(publicIdToDelete, employee.userId);
        }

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
    let uploadedImage = null;

    try {
        const user = req.user;
        const previousPublicId = user?.image?.publicId || "";
        const { name, phone, address, city, state, zip, country } = req.body || {};

        if (name !== undefined && (typeof name !== "string" || !name.trim())) {
            return res.status(400).json({
                success: false,
                message: "Name must be a non-empty string"
            });
        }

        if (req.file) {
            uploadedImage = await uploadImageFileToCloudinary(req.file, {
                folder: CLOUDINARY_FOLDERS.PROFILES
            });
        }

        const updateData = {};
        if (typeof name === "string" && name.trim()) updateData.name = name.trim();
        if (typeof phone === "string") updateData.phone = phone;
        if (typeof address === "string") updateData.address = address;
        if (typeof city === "string") updateData.city = city;
        if (typeof state === "string") updateData.state = state;
        if (typeof zip === "string") updateData.zip = zip;
        if (typeof country === "string") updateData.country = country;
        if (uploadedImage) {
            updateData.profileImage = uploadedImage.url;
            updateData.image = {
                url: uploadedImage.url,
                publicId: uploadedImage.publicId
            };
        }

        // Employees cannot modify their own role or salary
        const updatedUser = await User.findByIdAndUpdate(user._id, updateData, { new: true }).select("-password");

        if (uploadedImage && previousPublicId && previousPublicId !== uploadedImage.publicId) {
            await cleanupUnusedUserImage(previousPublicId, user._id);
        }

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
        await rollbackUploadedImage(uploadedImage);
        return res.status(error.status || 500).json({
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

        // 3. Dynamic Authoritative Leave Balance & Late Attendance Summary in IST
        const { month, year } = req.query;
        const leaveBalance = await calculateEmployeeLeaveBalances(employee._id, month, year);
        const lateSummary = await calculateEmployeeLateSummary(employee._id, month, year);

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
        const rawUpcomingHolidays = await Holiday.find({
            date: { $gte: startOfDay }
        })
            .sort({ date: 1 })
            .limit(4)
            .lean();

        const upcomingHolidays = rawUpcomingHolidays.map(h => formatHolidayItem(h));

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
                leaveBalance,
                lateSummary,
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
