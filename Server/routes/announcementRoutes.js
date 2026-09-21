import { Router } from "express";
import {
    createAnnouncement,
    deleteAnnouncement,
    getAnnouncements,
    updateAnnouncement
} from "../controllers/announcementController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const announcementRoutes = Router();

announcementRoutes.get("/", isAuth, getAnnouncements);
announcementRoutes.post("/", isAuth, isAdmin, createAnnouncement);
announcementRoutes.put("/:id", isAuth, isAdmin, updateAnnouncement);
announcementRoutes.delete("/:id", isAuth, isAdmin, deleteAnnouncement);

export default announcementRoutes;
