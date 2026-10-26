import mongoose, { Schema } from "mongoose";

const latePenaltySchema = new mongoose.Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },
        attendanceId: {
            type: Schema.Types.ObjectId,
            ref: "Attendance",
            required: true,
            unique: true
        },
        date: {
            type: Date,
            required: true
        },
        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },
        year: {
            type: Number,
            required: true
        },
        checkInTime: {
            type: Date
        },
        lateArrivalNumber: {
            type: Number,
            required: true,
            min: 1
        },
        isExceedingGrace: {
            type: Boolean,
            default: false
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
        status: { type: String, enum: ["Applied", "Waived", "Pending Review", "Reversed"], default: "Applied" },
        appliedBy: { type: String, default: "System" },
        remarks: { type: String, default: "", trim: true },
        reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
        reviewedAt: { type: Date },
        waiverReason: { type: String, default: "", trim: true },
        isDeductedInPayroll: { type: Boolean, default: false },
        payrollId: { type: Schema.Types.ObjectId, ref: "Payroll", default: null },
        deductionDate: { type: Date, default: null }
    },
    { timestamps: true }
);

latePenaltySchema.index({ employeeId: 1, month: 1, year: 1 });
latePenaltySchema.index({ date: -1 });

const LatePenalty = mongoose.model("LatePenalty", latePenaltySchema);
export default LatePenalty;
