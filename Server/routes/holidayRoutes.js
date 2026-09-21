import { Router } from "express";
import {
    createHoliday,
    deleteHoliday,
    getHolidays,
    updateHoliday
} from "../controllers/holidayController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";

const holidayRoutes = Router();

holidayRoutes.get("/", isAuth, getHolidays);
holidayRoutes.post("/", isAuth, isAdmin, createHoliday);
holidayRoutes.put("/:id", isAuth, isAdmin, updateHoliday);
holidayRoutes.delete("/:id", isAuth, isAdmin, deleteHoliday);

export default holidayRoutes;
