import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { DB } from "./configs/db.js";
import { logCloudinaryStartupStatus } from "./configs/cloudinary.js";
import createAdmin from "./controllers/AdminSeeds.js";

import authRoutes from "./routes/authRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import employeesRoutes from "./routes/employeesRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import salaryRoutes from "./routes/salaryRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import holidayRoutes from "./routes/holidayRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

export const normalizeOrigin = (value) => {
    if (typeof value !== "string") return "";
    return value.trim().replace(/\/+$/, "");
};

export const resolveAllowedOrigins = ({
    nodeEnv = process.env.NODE_ENV,
    clientUrl = process.env.CLIENT_URL
} = {}) => {
    const isProduction = nodeEnv === "production";
    const configured = typeof clientUrl === "string"
        ? clientUrl.split(",").map(normalizeOrigin).filter(Boolean)
        : [];

    if (isProduction) {
        return [...new Set(configured)];
    }

    return [
        ...new Set([
            ...configured,
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ].filter(Boolean))
    ];
};

export const createApp = ({
    nodeEnv = process.env.NODE_ENV,
    clientUrl = process.env.CLIENT_URL
} = {}) => {
    const app = express();
    const isProduction = nodeEnv === "production";
    const allowedOrigins = resolveAllowedOrigins({ nodeEnv, clientUrl });

    // Trust the reverse proxy (Render) so req.ip reflects the real client IP for rate limiting
    app.set("trust proxy", 1);

    app.use(cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            const normalizedOrigin = normalizeOrigin(origin);
            if (allowedOrigins.includes(normalizedOrigin)) {
                return callback(null, true);
            }
            const corsError = new Error(`CORS policy violation: origin ${origin} is not allowed`);
            corsError.status = 403;
            return callback(corsError);
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    }));

    // Health endpoint
    app.get("/health", (req, res) => {
        res.status(200).json({
            success: true,
            message: "HEMS HRMS API is running"
        });
    });

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(cookieParser());

    // Backward-compatible static serving only if legacy local uploads directory exists
    const legacyUploadsPath = path.resolve("public/uploads");
    if (fs.existsSync(legacyUploadsPath)) {
        app.use("/uploads", express.static(legacyUploadsPath));
    }

    // Mount all HRMS modules
    app.use("/hrms/auth", authRoutes);
    app.use("/hrms/department", departmentRoutes);
    app.use("/hrms/employees", employeesRoutes);
    app.use("/hrms/attendance", attendanceRoutes);
    app.use("/hrms/leaves", leaveRoutes);
    app.use("/hrms/salary", salaryRoutes);
    app.use("/hrms/payroll", payrollRoutes);
    app.use("/hrms/dashboard", dashboardRoutes);
    app.use("/hrms/announcements", announcementRoutes);
    app.use("/hrms/holidays", holidayRoutes);
    app.use("/hrms/notifications", notificationRoutes);
    app.use("/hrms/reports", reportRoutes);
    app.use("/hrms/contact", contactRoutes);

    app.use((req, res) => {
        res.status(404).json({
            success: false,
            message: `Route not found: ${req.method} ${req.originalUrl}`
        });
    });

    // Global Error Handler
    app.use((err, req, res, next) => {
        console.error("Internal Server Error:", err.message || err);
        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A conflict occurred with an existing unique record."
            });
        }
        if (err.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: `Invalid identifier format for field '${err.path || "id"}'.`
            });
        }
        if (err.name === "ValidationError") {
            const messages = Object.values(err.errors || {}).map((e) => e.message).filter(Boolean);
            return res.status(400).json({
                success: false,
                message: messages[0] || "Validation failed for the provided input."
            });
        }
        if (err.type === "entity.parse.failed") {
            return res.status(400).json({
                success: false,
                message: "Invalid JSON payload in request body."
            });
        }
        const statusCode = err.status || 500;
        const message =
            statusCode >= 500 && isProduction
                ? "Internal server error"
                : (err.message || "Internal server error");
        res.status(statusCode).json({
            success: false,
            message
        });
    });

    return app;
};

const app = createApp();
const PORT = process.env.PORT || 4040;

const currentFile = path.resolve(fileURLToPath(import.meta.url));
const entryFile = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isMainModule = process.platform === "win32"
    ? entryFile.toLowerCase() === currentFile.toLowerCase()
    : entryFile === currentFile;

if (isMainModule) {
    DB()
        .then(async () => {
            logCloudinaryStartupStatus();
            await createAdmin();

            app.listen(PORT, () => {
                console.log(`HEMS / HRMS Server running smoothly on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Failed to bootstrap server:", error);
            process.exit(1);
        });
}

export default app;
