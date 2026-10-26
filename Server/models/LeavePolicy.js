import mongoose from "mongoose";

const leavePolicySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            default: "Default Leave & Excess Deduction Policy"
        },
        annualLeaveQuotaDefault: {
            type: Number,
            default: 24,
            min: 0
        },
        payrollDivisor: {
            type: Number,
            default: 26,
            min: 1
        },
        salaryBasis: {
            type: String,
            enum: ["basic", "gross"],
            default: "gross"
        },
        description: {
            type: String,
            default: "Standard monthly leave entitlement is derived from annual quota / 12 (default: 2 days/month). Approved leave exceeding monthly entitlement is deducted from payroll based on daily rate (Monthly Salary / 26 payable days)."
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

const LeavePolicy = mongoose.model("LeavePolicy", leavePolicySchema);
export default LeavePolicy;
