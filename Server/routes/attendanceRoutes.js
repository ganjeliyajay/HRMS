import { Router } from "express";
import { checkIn, checkOut, getAllAttendance, getAttendanceByEmployee, getMyAttendance } from "../controllers/AttendanceController.js";
import { isAuth } from "../middleware/isAuth.js";

const attendanceRoutes = Router()

//Employee
attendanceRoutes.post('/check-in',isAuth, checkIn)
attendanceRoutes.put('/check-out',isAuth,checkOut)
attendanceRoutes.get('/me',isAuth,getMyAttendance)

//Admin
attendanceRoutes.get('/',isAuth, getAllAttendance)
attendanceRoutes.get('/:id',isAuth, getAttendanceByEmployee)

export default attendanceRoutes