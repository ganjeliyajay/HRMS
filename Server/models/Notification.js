import mongoose, { Schema } from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipient: { type: Schema.Types.ObjectId, ref: "User", default: null }, // null = all users
        title: { type: String, required: true, trim: true },
        message: { type: String, required: true, trim: true },
        type: {
            type: String,
            enum: ["leave", "payroll", "attendance", "announcement", "system"],
            default: "system"
        },
        targetAudience: {
            type: String,
            enum: ["all", "employees", "admin"],
            default: "all"
        },
        isRead: { type: Boolean, default: false },
        readBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
        link: { type: String, default: "" }
    },
    {
        timestamps: true
    }
);

notificationSchema.index({ recipient: 1, isRead: 1 });

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
