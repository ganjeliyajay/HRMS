import { Router } from "express";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";
import {
    addDepartment,
    deleteDepartment,
    getDepartment,
    getDepartmentById,
    updateDepartment
} from "../controllers/departmentController.js";

const departmentRoutes = Router();

departmentRoutes.post("/add", isAuth, isAdmin, addDepartment);
departmentRoutes.get("/", isAuth, getDepartment);
departmentRoutes.get("/:id", isAuth, getDepartmentById);
departmentRoutes.put("/edit/:id", isAuth, isAdmin, updateDepartment);
departmentRoutes.put("/:id", isAuth, isAdmin, updateDepartment);
departmentRoutes.delete("/delete/:id", isAuth, isAdmin, deleteDepartment);
departmentRoutes.delete("/:id", isAuth, isAdmin, deleteDepartment);

export default departmentRoutes;
