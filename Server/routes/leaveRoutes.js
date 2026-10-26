import { Router } from "express";
import {
    applyLeave,
    approveLeave,
    cancelLeave,
    getAdminExcessLeaveSummary,
    getAllLeaves,
    getLeaveById,
    getLeaveBalance,
    getLeavePolicy,
    getMyExcessLeaveSummary,
    getMyLeaves,
    rejectLeave,
    updateLeavePolicy
} from "../controllers/leaveController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const leaveRoutes = Router();

// Employee routes
leaveRoutes.post("/", isAuth, applyLeave);
leaveRoutes.get("/my", isAuth, getMyLeaves);
leaveRoutes.get("/balance", isAuth, getLeaveBalance);
leaveRoutes.get("/policy", isAuth, getLeavePolicy);
leaveRoutes.get("/excess-summary/me", isAuth, getMyExcessLeaveSummary);
leaveRoutes.delete("/:id", isAuth, cancelLeave);

// Admin routes
leaveRoutes.get("/", isAuth, isAdmin, getAllLeaves);
leaveRoutes.get("/excess-summary/admin", isAuth, isAdmin, getAdminExcessLeaveSummary);
leaveRoutes.put("/policy", isAuth, isAdmin, updateLeavePolicy);
leaveRoutes.get("/:id", isAuth, isAdmin, getLeaveById);
leaveRoutes.put("/:id/approve", isAuth, isAdmin, approveLeave);
leaveRoutes.put("/:id/reject", isAuth, isAdmin, rejectLeave);

export default leaveRoutes;
