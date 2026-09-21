import { Router } from "express";
import {
    checkIn,
    checkOut,
    getAllAttendance,
    getAttendanceByEmployee,
    getMyAttendance
} from "../controllers/AttendanceController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const attendanceRoutes = Router();

// Employee Attendance
attendanceRoutes.post("/check-in", isAuth, checkIn);
attendanceRoutes.put("/check-out", isAuth, checkOut);
attendanceRoutes.get("/me", isAuth, getMyAttendance);

// Admin Attendance
attendanceRoutes.get("/", isAuth, isAdmin, getAllAttendance);
attendanceRoutes.get("/:id", isAuth, isAdmin, getAttendanceByEmployee);

export default attendanceRoutes;