import { Router } from "express";
import {
    getAllSalaries,
    getEmployeeSalary,
    getMySalary,
    updateEmployeeSalary
} from "../controllers/salaryController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const salaryRoutes = Router();

// Employee view own salary
salaryRoutes.get("/my", isAuth, getMySalary);

// Admin salary management
salaryRoutes.get("/", isAuth, isAdmin, getAllSalaries);
salaryRoutes.get("/employee/:id", isAuth, isAdmin, getEmployeeSalary);
salaryRoutes.put("/employee/:id", isAuth, isAdmin, updateEmployeeSalary);

export default salaryRoutes;
