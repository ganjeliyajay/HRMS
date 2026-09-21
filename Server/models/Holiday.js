import mongoose from "mongoose";

const holidaySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        date: { type: Date, required: true },
        description: { type: String, default: "", trim: true },
        isOptional: { type: Boolean, default: false }
    },
    {
        timestamps: true
    }
);

holidaySchema.index({ date: 1 });

const Holiday = mongoose.model("Holiday", holidaySchema);
export default Holiday;
