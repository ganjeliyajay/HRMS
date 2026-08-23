import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { DB } from "./configs/db.js";
import createAdmin from "./controllers/AdminSeeds.js";

import { authRoutes } from "./routes/userRoutesRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import employeesRoutes from "./routes/employeesRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/uploads", express.static("public/uploads"));

app.use("/hrms/auth", authRoutes);
app.use("/hrms/department", departmentRoutes);
app.use("/hrms/employees", employeesRoutes);
app.use('/hrms/attendance', attendanceRoutes)

app.use((req, res) => {
    res.status(404).json({
        success: false, 
        message: "Route not found"
    });
});

DB()
    .then(async () => {
        await createAdmin();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error(error);
    });