import { Router } from "express";
import {
    getAttendanceReport,
    getEmployeeReport,
    getLeaveReport,
    getPayrollReport,
    getSalaryReport
} from "../controllers/reportController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const reportRoutes = Router();

reportRoutes.get("/employees", isAuth, isAdmin, getEmployeeReport);
reportRoutes.get("/attendance", isAuth, isAdmin, getAttendanceReport);
reportRoutes.get("/leaves", isAuth, isAdmin, getLeaveReport);
reportRoutes.get("/payroll", isAuth, isAdmin, getPayrollReport);
reportRoutes.get("/salary", isAuth, isAdmin, getSalaryReport);

export default reportRoutes;
