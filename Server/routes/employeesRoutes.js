import { Router } from "express";
import {
    addEmployees,
    deleteEmployee,
    getEmployee,
    getEmployeeDashboard,
    getEmployees,
    getMyProfile,
    updateEmployee,
    updateMyProfile,
    changeMyPassword,
    upload
} from "../controllers/employeesControlles.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin, isEmployee } from "../middleware/rbac.js";

const employeesRoutes = Router();

// ==========================================
// SPECIFIC ROUTES (Must come before /:id)
// ==========================================

// Employee Dashboard & Profile APIs
employeesRoutes.get("/dashboard/me", isAuth, isEmployee, getEmployeeDashboard);
employeesRoutes.get("/profile/me", isAuth, getMyProfile);
employeesRoutes.put("/profile/me", isAuth, upload.single("profileImage"), updateMyProfile);
employeesRoutes.patch("/profile/password", isAuth, changeMyPassword);

// ==========================================
// ADMIN EMPLOYEE MANAGEMENT ROUTES
// ==========================================

employeesRoutes.post("/add", isAuth, isAdmin, upload.single("profileImage"), addEmployees);
employeesRoutes.get("/", isAuth, isAdmin, getEmployees);

// ==========================================
// DYNAMIC ROUTES (Must come after specific routes)
// ==========================================

employeesRoutes.get("/:id", isAuth, isAdmin, getEmployee);
employeesRoutes.put("/:id", isAuth, isAdmin, upload.single("profileImage"), updateEmployee);
employeesRoutes.delete("/:id", isAuth, isAdmin, deleteEmployee);

export default employeesRoutes;