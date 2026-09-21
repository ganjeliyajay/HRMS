import mongoose, { Schema } from "mongoose";

const salarySchema = new mongoose.Schema(
    {
        employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
        basicSalary: { type: Number, required: true, min: 0 },
        allowances: { type: Number, default: 0, min: 0 },
        deductions: { type: Number, default: 0, min: 0 },
        bonus: { type: Number, default: 0, min: 0 },
        overtime: { type: Number, default: 0, min: 0 },
        grossSalary: { type: Number, required: true, min: 0 },
        netSalary: { type: Number, required: true, min: 0 },
        effectiveFrom: { type: Date, default: Date.now },
        effectiveTo: { type: Date, default: null },
        status: { type: String, enum: ["active", "archived"], default: "active" }
    },
    {
        timestamps: true
    }
);

salarySchema.index(
    { employeeId: 1, status: 1 },
    { unique: true, partialFilterExpression: { status: "active" } }
);

const Salary = mongoose.model("Salary", salarySchema);
export default Salary;
