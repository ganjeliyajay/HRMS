import express from "express";
import { submitContactMessage, getContactMessages } from "../controllers/contactController.js";
import { isAuth } from "../middleware/isAuth.js";

const router = express.Router();

// Public submission endpoint for the landing page
router.post("/", submitContactMessage);

// Protected admin endpoint for reviewing contact inquiries
router.get("/", isAuth, getContactMessages);

export default router;
