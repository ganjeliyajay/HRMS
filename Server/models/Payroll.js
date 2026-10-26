import mongoose, { Schema } from "mongoose";

const payrollSchema = new mongoose.Schema(
    {
        employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
        month: { type: Number, required: true, min: 1, max: 12 },
        year: { type: Number, required: true },
        basicSalary: { type: Number, required: true, min: 0 },
        allowances: { type: Number, default: 0, min: 0 },
        deductions: { type: Number, default: 0, min: 0 },
        lateDeductions: { type: Number, default: 0, min: 0 },
        excessLeaveDeductions: { type: Number, default: 0, min: 0 },
        bonus: { type: Number, default: 0, min: 0 },
        overtime: { type: Number, default: 0, min: 0 },
        grossSalary: { type: Number, required: true, min: 0 },
        netSalary: { type: Number, required: true, min: 0 },
        paymentStatus: {
            type: String,
            enum: ["Paid", "Pending", "Processing"],
            default: "Pending"
        },
        paymentDate: { type: Date, default: null },
        generatedAt: { type: Date, default: Date.now }
    },
    {
        timestamps: true
    }
);

payrollSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });

const Payroll = mongoose.model("Payroll", payrollSchema);
export default Payroll;
