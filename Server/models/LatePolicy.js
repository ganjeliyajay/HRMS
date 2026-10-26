import mongoose from "mongoose";

const latePolicySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            default: "Default Late Attendance Policy"
        },
        workStartTime: {
            type: String,
            default: "09:00"
        },
        graceCheckInTime: {
            type: String,
            default: "09:30"
        },
        monthlyGraceLimit: {
            type: Number,
            default: 3,
            min: 0
        },
        penaltyType: {
            type: String,
            enum: ["warning", "leave_deduction", "monetary_deduction", "attendance_deduction"],
            default: "warning"
        },
        penaltyAmount: {
            type: Number,
            default: 0,
            min: 0
        },
        description: {
            type: String,
            default: "Employees are allowed up to 3 late check-ins per month without penalty. Subsequent late check-ins trigger an informational warning."
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const LatePolicy = mongoose.model("LatePolicy", latePolicySchema);
export default LatePolicy;
