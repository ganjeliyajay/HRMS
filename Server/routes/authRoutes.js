import { Router } from "express";
import { login, logout, verifyUser } from "../controllers/authControllers.js";
import { isAuth } from "../middleware/isAuth.js";

export const authRoutes = Router();

authRoutes.post("/login", login);
authRoutes.get("/verify", isAuth, verifyUser);
authRoutes.get("/logout", logout);

export default authRoutes;
