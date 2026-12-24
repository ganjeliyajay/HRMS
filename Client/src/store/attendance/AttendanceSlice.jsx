import { createSlice } from '@reduxjs/toolkit';
import {
    checkIn,
    checkOut,
    getAllAttendance,
    getAttendanceByEmployee,
    getMyAttendance,
    getMyLateSummary,
    getMyLatePenalties,
    getAdminLateTracking,
    getAdminLatePenalties,
    waivePenalty,
    getLatePolicy,
    updateLatePolicy
} from './AttendanceThunk'
import { logout } from '../auth/AuthThunk';

const initialState = {
    att_loading: false,
    att_error: null,
    attendance: [],
    myAttendance: [],
    employeeAttendance: [],
    myLateSummary: null,
    myLatePenalties: null,
    adminLateTracking: null,
    adminLatePenalties: null,
    latePolicy: null
};

const AttendanceSlice = createSlice({
    name: "attendance",
    initialState,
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

            // getMyLateSummary
            .addCase(getMyLateSummary.fulfilled, (state, action) => {
                state.myLateSummary = action.payload;
            })

            // getAdminLateTracking
            .addCase(getAdminLateTracking.fulfilled, (state, action) => {
                state.adminLateTracking = action.payload;
            })

            // getMyLatePenalties
            .addCase(getMyLatePenalties.fulfilled, (state, action) => {
                state.myLatePenalties = action.payload;
            })

            // getAdminLatePenalties
            .addCase(getAdminLatePenalties.fulfilled, (state, action) => {
                state.adminLatePenalties = action.payload;
            })

            // waivePenalty
            .addCase(waivePenalty.fulfilled, (state, action) => {
                const waived = action.payload;
                if (state.adminLateTracking?.tracking) {
                    state.adminLateTracking.tracking = state.adminLateTracking.tracking.map(emp => {
                        const updatedPenalties = (emp.penalties || []).map(p => p._id === waived._id ? waived : p);
                        const activeCount = updatedPenalties.filter(p => p.status === 'Applied' && p.isExceedingGrace).length;
                        return { ...emp, penalties: updatedPenalties, activePenaltiesCount: activeCount };
                    });
                }
                if (state.adminLatePenalties?.penalties) {
                    state.adminLatePenalties.penalties = state.adminLatePenalties.penalties.map(p => p._id === waived._id ? { ...p, status: 'Waived', waiverReason: waived.waiverReason } : p);
                }
                if (state.myLateSummary?.penalties) {
                    state.myLateSummary.penalties = state.myLateSummary.penalties.map(p => p._id === waived._id ? waived : p);
                }
                if (state.myLatePenalties?.penalties) {
                    state.myLatePenalties.penalties = state.myLatePenalties.penalties.map(p => p._id === waived._id ? { ...p, status: 'Waived', waiverReason: waived.waiverReason } : p);
                }
            })

            // getLatePolicy
            .addCase(getLatePolicy.fulfilled, (state, action) => {
                state.latePolicy = action.payload;
            })

            // updateLatePolicy
            .addCase(updateLatePolicy.fulfilled, (state, action) => {
                state.latePolicy = action.payload;
            })
            .addCase(updateLatePolicy.rejected, (state, action) => {
                state.att_error = action.payload;
            })

            .addCase(logout.fulfilled, () => initialState);
    }
})

export default AttendanceSlice.reducer