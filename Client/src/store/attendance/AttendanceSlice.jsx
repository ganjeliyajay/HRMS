import { createSlice } from '@reduxjs/toolkit'
import { checkIn, checkOut, getAllAttendance, getAttendanceByEmployee, getMyAttendance } from './attendanceThunk'

const AttendanceSlice = createSlice({
    name: "attendance",
    initialState: {
        att_loading: false,
        att_error: null,
        attendance: [],
        myAttendance: [],
        employeeAttendance: []
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(checkIn.pending, (state) => {
                state.att_loading = true;
                state.att_error = null;
            })
            .addCase(checkIn.fulfilled, (state, action) => {
                state.att_loading = false;
            })
            .addCase(checkIn.rejected, (state, action) => {
                state.att_loading = false;
                state.att_error = action.payload;
            })

            //checkout
            .addCase(checkOut.pending, (state) => {
                state.att_loading = true;
                state.att_error = null;
            })
            .addCase(checkOut.fulfilled, (state, action) => {
                state.att_loading = false;
            })
            .addCase(checkOut.rejected, (state, action) => {
                state.att_loading = false;
                state.att_error = action.payload;
            })

            //myAttendance
            .addCase(getMyAttendance.pending, (state) => {
                state.att_loading = true;
                state.att_error = null;
            })
            .addCase(getMyAttendance.fulfilled, (state, action) => {
                state.att_loading = false;
                state.myAttendance = action.payload.attendance;
            })
            .addCase(getMyAttendance.rejected, (state, action) => {
                state.att_loading = false;
                state.att_error = action.payload;
            })

            //allAttendance
            .addCase(getAllAttendance.pending, (state) => {
                state.att_loading = true;
                state.att_error = null;
            })
            .addCase(getAllAttendance.fulfilled, (state, action) => {
                state.att_loading = false;
                state.attendance = action.payload.attendance;
            })
            .addCase(getAllAttendance.rejected, (state, action) => {
                state.att_loading = false;
                state.att_error = action.payload;
            })

            //employeeAttendance
            .addCase(getAttendanceByEmployee.pending, (state) => {
                state.att_loading = true;
                state.att_error = null;
            })
            .addCase(getAttendanceByEmployee.fulfilled, (state, action) => {
                state.att_loading = false;
                state.employeeAttendance = action.payload.attendance;
            })
            .addCase(getAttendanceByEmployee.rejected, (state, action) => {
                state.att_loading = false;
                state.att_error = action.payload;
            })
    }
})

export default AttendanceSlice.reducer