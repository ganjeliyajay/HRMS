import { createSlice } from "@reduxjs/toolkit";
import {
    applyLeave,
    approveLeave,
    cancelLeave,
    getAdminExcessLeaveSummary,
    getAllLeaves,
    getLeaveBalance,
    getLeavePolicy,
    getMyExcessLeaveSummary,
    getMyLeaves,
    rejectLeave,
    updateLeavePolicy
} from "./LeaveThunk";

const initialState = {
    leaves: [],
    myLeaves: [],
    leaveBalance: {
        total: 24,
        used: 0,
        remaining: 24,
        pending: 0
    },
    leavePolicy: null,
    adminExcessLeave: null,
    myExcessLeave: null,
    loading: false,
    error: null
};

const leaveSlice = createSlice({
    name: "leave",
    initialState,
    reducers: {
        clearLeaveError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        // getAllLeaves
        builder.addCase(getAllLeaves.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(getAllLeaves.fulfilled, (state, action) => {
            state.loading = false;
            state.leaves = action.payload || [];
        });
        builder.addCase(getAllLeaves.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch leaves";
        });

        // getMyLeaves
        builder.addCase(getMyLeaves.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(getMyLeaves.fulfilled, (state, action) => {
            state.loading = false;
            state.myLeaves = action.payload?.leaves || [];
            if (action.payload?.leaveBalance) {
                state.leaveBalance = action.payload.leaveBalance;
            }
        });
        builder.addCase(getMyLeaves.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch your leaves";
        });

        // applyLeave
        builder.addCase(applyLeave.fulfilled, (state, action) => {
            if (action.payload?.leave) {
                state.myLeaves.unshift(action.payload.leave);
                state.leaveBalance.pending += 1;
            }
        });

        // approveLeave
        builder.addCase(approveLeave.fulfilled, (state, action) => {
            const updated = action.payload;
            state.leaves = state.leaves.map(l => l._id === updated._id ? { ...l, ...updated } : l);
        });

        // rejectLeave
        builder.addCase(rejectLeave.fulfilled, (state, action) => {
            const updated = action.payload;
            state.leaves = state.leaves.map(l => l._id === updated._id ? { ...l, ...updated } : l);
        });

        // cancelLeave
        builder.addCase(cancelLeave.fulfilled, (state, action) => {
            const { id } = action.payload;
            state.myLeaves = state.myLeaves.map(l => l._id === id ? { ...l, status: "Cancelled" } : l);
        });

        // getLeaveBalance
        builder.addCase(getLeaveBalance.fulfilled, (state, action) => {
            if (action.payload) {
                state.leaveBalance = action.payload;
            }
        });

        // getLeavePolicy
        builder.addCase(getLeavePolicy.fulfilled, (state, action) => {
            state.leavePolicy = action.payload;
        });

        // updateLeavePolicy
        builder.addCase(updateLeavePolicy.fulfilled, (state, action) => {
            state.leavePolicy = action.payload;
        });

        // getMyExcessLeaveSummary
        builder.addCase(getMyExcessLeaveSummary.fulfilled, (state, action) => {
            state.myExcessLeave = action.payload;
        });

        // getAdminExcessLeaveSummary
        builder.addCase(getAdminExcessLeaveSummary.fulfilled, (state, action) => {
            state.adminExcessLeave = action.payload;
        });
    }
});

export const { clearLeaveError } = leaveSlice.actions;
export default leaveSlice.reducer;
