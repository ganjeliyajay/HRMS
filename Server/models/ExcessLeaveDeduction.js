import mongoose, { Schema } from "mongoose";

const excessLeaveDeductionSchema = new mongoose.Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },
        leaveId: {
            type: Schema.Types.ObjectId,
            ref: "Leave",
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
        leaveStartDate: {
            type: Date,
            required: true
        },
        leaveEndDate: {
            type: Date,
            required: true
        },
        approvedDays: {
            type: Number,
            required: true,
            min: 0
        },
        paidDays: {
            type: Number,
            default: 0,
            min: 0
        },
        excessDays: {
            type: Number,
            required: true,
            min: 0
        },
        dailyRate: {
            type: Number,
            required: true,
            min: 0
        },
        deductionAmount: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            enum: ["Applied", "Waived", "Pending Review", "Reversed"],
            default: "Applied"
        },
        isDeductedInPayroll: {
            type: Boolean,
            default: false
        },
        payrollId: {
            type: Schema.Types.ObjectId,
            ref: "Payroll",
            default: null
        },
        deductionDate: {
            type: Date,
            default: null
        },
        remarks: {
            type: String,
            default: "",
            trim: true
        }
    },
    {
        timestamps: true
    }
);

excessLeaveDeductionSchema.index({ leaveId: 1, month: 1, year: 1 }, { unique: true });
excessLeaveDeductionSchema.index({ employeeId: 1, month: 1, year: 1 });

const ExcessLeaveDeduction = mongoose.model("ExcessLeaveDeduction", excessLeaveDeductionSchema);
export default ExcessLeaveDeduction;
