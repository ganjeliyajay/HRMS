import jwt from "jsonwebtoken";
import User from "../models/Users.js";
import Employee from "../models/Employees.js";

export const isAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
        const token = bearerToken || req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decodedToken._id)
            .select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "employee") {
            const empRecord = await Employee.findOne({ userId: user._id }).select("status").lean();
            if (empRecord && empRecord.status !== "Active") {
                return res.status(403).json({
                    success: false,
                    message: "Account is inactive or terminated. Please contact HR."
                });
            }
        }

        req.user = user;

        next();

    } catch (error) {

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};