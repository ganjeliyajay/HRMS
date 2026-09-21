import mongoose, { Schema } from "mongoose";

const announcementSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        content: { type: String, required: true, trim: true },
        category: { type: String, default: "General", trim: true },
        targetAudience: {
            type: String,
            enum: ["all", "employees", "admin"],
            default: "all"
        },
        createdBy: { type: Schema.Types.ObjectId, ref: "User" }
    },
    {
        timestamps: true
    }
);

const Announcement = mongoose.model("Announcement", announcementSchema);
export default Announcement;
