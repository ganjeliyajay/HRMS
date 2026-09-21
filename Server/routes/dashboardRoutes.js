import { Router } from "express";
import { getAdminDashboardStats } from "../controllers/dashboardController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const dashboardRoutes = Router();

dashboardRoutes.get("/admin", isAuth, isAdmin, getAdminDashboardStats);

export default dashboardRoutes;
