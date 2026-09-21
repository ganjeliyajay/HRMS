import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
    {
        dep_name: { type: String, required: true, trim: true, unique: true },
        dep_description: { type: String, default: "", trim: true }
    },
    {
        timestamps: true
    }
);

const Department = mongoose.model("Department", departmentSchema)
export default Department