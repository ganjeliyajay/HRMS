import mongoose, { Schema } from "mongoose";

const employeeSchema = new mongoose.Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        employeeId: { type: String, required: true, unique: true },
        dob: { type: Date },
        gender: { type: String, enum: ["Male", "Female", "Other"] },
        maritalStatus: { type: String, enum: ["Single", "Married", "Divorced", "Widowed"] },
        designation: { type: String, required: true },
        department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
        salary: { type: Number, required: true, min: 0 },
        annualLeaveQuota: { type: Number, default: 24, min: 0 },
        status: { type: String, enum: ["Active", "Inactive", "Terminated"], default: "Active" }
    },
    {
        timestamps: true
    }
);

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;