import { Router } from "express";
import {
    checkIn,
    checkOut,
    getAdminLatePenalties,
    getAdminLateTracking,
    getAllAttendance,
    getAttendanceByEmployee,
    getLatePolicy,
    getMyAttendance,
    getMyLatePenalties,
    getMyLateSummary,
    updateLatePolicy,
    waivePenalty
} from "../controllers/AttendanceController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const attendanceRoutes = Router();

// Employee Attendance & Late Penalties
attendanceRoutes.post("/check-in", isAuth, checkIn);
attendanceRoutes.put("/check-out", isAuth, checkOut);
attendanceRoutes.get("/me", isAuth, getMyAttendance);
attendanceRoutes.get("/late-summary/me", isAuth, getMyLateSummary);
attendanceRoutes.get("/late-penalties/me", isAuth, getMyLatePenalties);
attendanceRoutes.get("/policy", isAuth, getLatePolicy);

// Admin Attendance & Penalty Management
attendanceRoutes.get("/", isAuth, isAdmin, getAllAttendance);
attendanceRoutes.get("/late-summary/admin", isAuth, isAdmin, getAdminLateTracking);
attendanceRoutes.get("/late-penalties/admin", isAuth, isAdmin, getAdminLatePenalties);
attendanceRoutes.put("/penalties/:id/waive", isAuth, isAdmin, waivePenalty);
attendanceRoutes.put("/policy", isAuth, isAdmin, updateLatePolicy);
attendanceRoutes.get("/:id", isAuth, isAdmin, getAttendanceByEmployee);

export default attendanceRoutes;