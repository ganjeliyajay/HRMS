import mongoose, { Schema } from "mongoose";

const leaveSchema = new mongoose.Schema(
    {
        employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
        leaveType: {
            type: String,
            enum: ["Sick Leave", "Casual Leave", "Paid Leave", "Unpaid Leave"],
            required: true
        },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        totalDays: { type: Number, required: true, min: 0.5 },
        reason: { type: String, required: true, trim: true },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected", "Cancelled"],
            default: "Pending"
        },
        adminComment: { type: String, default: "", trim: true },
        reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
        reviewedAt: { type: Date }
    },
    {
        timestamps: true
    }
);

leaveSchema.index({ employeeId: 1, status: 1 });
leaveSchema.index({ startDate: 1, endDate: 1 });

const Leave = mongoose.model("Leave", leaveSchema);
export default Leave;
