import mongoose, { Schema } from "mongoose";

const attendanceSchema = new mongoose.Schema({
    employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
    date: { type: Date, required: true },
    checkIn: { type: Date, default: null },
    checkOut: { type: Date, default: null },
    workingHours: { type: Number },
    status: { type: String, enum: ['present', 'absent', 'late', 'half_day'], default: 'absent' },
    remarks: { type: String, default: "", trim: true }

}, {
    timestamps: true
})

// One employee can have only one attendance record per day
attendanceSchema.index(
    { employeeId: 1, date: 1 },
    { unique: true }
);

const Attendance = mongoose.model("Attendance", attendanceSchema);
export default Attendance