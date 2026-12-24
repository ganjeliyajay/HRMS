import express from "express";
import { submitContactMessage, getContactMessages } from "../controllers/contactController.js";
import { isAuth } from "../middleware/isAuth.js";
import { isAdmin } from "../middleware/rbac.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

export const contactRateLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    max: 10,
    message: "Too many contact inquiries submitted. Please try again later."
});

// Public submission endpoint for the landing page
router.post("/", contactRateLimiter, submitContactMessage);

// Protected admin endpoint for reviewing contact inquiries
router.get("/", isAuth, isAdmin, getContactMessages);

export default router;
