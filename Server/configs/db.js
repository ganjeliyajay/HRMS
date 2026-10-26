import mongoose from "mongoose";

export const DB = async () => {
    try {
        let uri = process.env.MONGO_URI || process.env.DB || "mongodb://127.0.0.1:27017/HRMS-System?retryWrites=false";
        if (!uri.includes("retryWrites=")) {
            uri += (uri.includes("?") ? "&" : "?") + "retryWrites=false";
        }
        await mongoose.connect(uri);
        console.log("Database connected successfully to:", uri.replace(/:([^:@]{1,})@/, ":****@"));
    } catch (error) {
        console.error("Database connection error:", error);
        throw error;
    }
};