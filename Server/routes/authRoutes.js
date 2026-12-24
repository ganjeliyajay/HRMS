import { Router } from "express";
import { login, logout, verifyUser } from "../controllers/authControllers.js";
import { isAuth } from "../middleware/isAuth.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";

export const authRoutes = Router();

export const loginRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 25,
    message: "Too many login attempts. Please wait 15 minutes before trying again."
});

export const accountLoginRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many failed login attempts for this account. Please wait 15 minutes before trying again.",
    keyGenerator: (req) => {
        const email = req.body?.email;
        if (typeof email !== "string") return null;
        const normalized = email.trim().toLowerCase();
        return normalized || null;
    }
});

authRoutes.post("/login", loginRateLimiter, accountLoginRateLimiter, login);
authRoutes.get("/verify", isAuth, verifyUser);
authRoutes.get("/logout", logout);

export default authRoutes;
