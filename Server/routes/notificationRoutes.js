import { Router } from "express";
import {
    getMyNotifications,
    markAllAsRead,
    markAsRead
} from "../controllers/notificationController.js";
import { isAuth } from "../middleware/isAuth.js";

const notificationRoutes = Router();

notificationRoutes.get("/", isAuth, getMyNotifications);
notificationRoutes.put("/read-all", isAuth, markAllAsRead);
notificationRoutes.put("/:id/read", isAuth, markAsRead);

export default notificationRoutes;
