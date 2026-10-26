import ContactMessage from "../models/ContactMessage.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const submitContactMessage = async (req, res, next) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || typeof name !== "string" || name.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid full name (at least 2 characters)."
            });
        }

        if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (!subject || typeof subject !== "string" || subject.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Please enter a subject (at least 3 characters)."
            });
        }

        if (!message || typeof message !== "string" || message.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: "Please provide a message with at least 10 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedSubject = subject.trim();
        const normalizedMessage = message.trim();
        const normalizedName = name.trim();

        // Check for accidental duplicate submission in the last 60 seconds
        const sixtySecondsAgo = new Date(Date.now() - 60 * 1000);
        const existingRecent = await ContactMessage.findOne({
            email: normalizedEmail,
            subject: normalizedSubject,
            createdAt: { $gte: sixtySecondsAgo }
        });

        if (existingRecent) {
            return res.status(429).json({
                success: false,
                message: "A message with this subject was recently submitted. Please wait a moment before sending another inquiry."
            });
        }

        const clientIp = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "";

        const savedMessage = await ContactMessage.create({
            name: normalizedName,
            email: normalizedEmail,
            subject: normalizedSubject,
            message: normalizedMessage,
            ipAddress: typeof clientIp === "string" ? clientIp.split(",")[0].trim() : ""
        });

        return res.status(201).json({
            success: true,
            message: "Thank you for reaching out! Your message has been safely received. The HEMS HRMS team will review it shortly.",
            referenceId: savedMessage._id
        });
    } catch (error) {
        next(error);
    }
};

export const getContactMessages = async (req, res, next) => {
    try {
        const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(50);
        return res.status(200).json({
            success: true,
            count: messages.length,
            messages
        });
    } catch (error) {
        next(error);
    }
};
