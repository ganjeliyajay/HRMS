import { Router } from "express";
import {
    applyLeave,
    approveLeave,
    cancelLeave,
    getAllLeaves,
    getLeaveById,
    getMyLeaves,
    rejectLeave
} from "../controllers/leaveController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const leaveRoutes = Router();

// Employee routes
leaveRoutes.post("/", isAuth, applyLeave);
leaveRoutes.get("/my", isAuth, getMyLeaves);
leaveRoutes.delete("/:id", isAuth, cancelLeave);

// Admin routes
leaveRoutes.get("/", isAuth, isAdmin, getAllLeaves);
leaveRoutes.get("/:id", isAuth, isAdmin, getLeaveById);
leaveRoutes.put("/:id/approve", isAuth, isAdmin, approveLeave);
leaveRoutes.put("/:id/reject", isAuth, isAdmin, rejectLeave);

export default leaveRoutes;
