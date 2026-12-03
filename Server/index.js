import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { DB } from "./configs/db.js";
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

const app = express();

const PORT = process.env.PORT || 4040;
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = isProduction
    ? (process.env.CLIENT_URL ? [process.env.CLIENT_URL] : [])
    : [process.env.CLIENT_URL || "http://localhost:5173", "http://localhost:5173", "http://127.0.0.1:5173"].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`CORS policy violation: origin ${origin} is not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
}));

//test
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "HEMS HRMS API is running"
    });
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static uploads folder
app.use("/uploads", express.static("public/uploads"));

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
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

DB()
    .then(async () => {
        await createAdmin();

        app.listen(PORT, () => {
            console.log(`HEMS / HRMS Server running smoothly on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Failed to bootstrap server:", error);
    });