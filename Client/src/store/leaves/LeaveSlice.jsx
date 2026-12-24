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
import { logout } from "../auth/AuthThunk";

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
        builder.addCase(applyLeave.pending, (state) => {
            state.error = null;
        });
        builder.addCase(applyLeave.fulfilled, (state, action) => {
            const created = action.payload?.leave;
            if (created) {
                state.myLeaves.unshift(created);
                const days = Number(created.totalDays) || 0;
                if (state.leaveBalance?.annual) {
                    state.leaveBalance.annual.pending = (state.leaveBalance.annual.pending || 0) + 1;
                    state.leaveBalance.annual.pendingDays = (state.leaveBalance.annual.pendingDays || 0) + days;
                }
                state.leaveBalance.pending = (state.leaveBalance.pending || 0) + 1;
            }
        });
        builder.addCase(applyLeave.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to apply for leave";
        });

        // approveLeave
        builder.addCase(approveLeave.fulfilled, (state, action) => {
            const updated = action.payload;
            if (updated?._id) {
                state.leaves = state.leaves.map(l => l._id === updated._id ? { ...l, ...updated } : l);
            }
        });
        builder.addCase(approveLeave.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to approve leave";
        });

        // rejectLeave
        builder.addCase(rejectLeave.fulfilled, (state, action) => {
            const updated = action.payload;
            if (updated?._id) {
                state.leaves = state.leaves.map(l => l._id === updated._id ? { ...l, ...updated } : l);
            }
        });
        builder.addCase(rejectLeave.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to reject leave";
        });

        // cancelLeave
        builder.addCase(cancelLeave.fulfilled, (state, action) => {
            const { id } = action.payload || {};
            if (id) {
                state.myLeaves = state.myLeaves.map(l => l._id === id ? { ...l, status: "Cancelled" } : l);
            }
        });
        builder.addCase(cancelLeave.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to cancel leave";
        });

        // getLeaveBalance
        builder.addCase(getLeaveBalance.fulfilled, (state, action) => {
            if (action.payload) {
                state.leaveBalance = action.payload;
            }
        });
        builder.addCase(getLeaveBalance.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch leave balance";
        });

        // getLeavePolicy
        builder.addCase(getLeavePolicy.fulfilled, (state, action) => {
            state.leavePolicy = action.payload;
        });

        // updateLeavePolicy
        builder.addCase(updateLeavePolicy.fulfilled, (state, action) => {
            state.leavePolicy = action.payload;
        });
        builder.addCase(updateLeavePolicy.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to update leave policy";
        });

        // getMyExcessLeaveSummary
        builder.addCase(getMyExcessLeaveSummary.fulfilled, (state, action) => {
            state.myExcessLeave = action.payload;
        });

        // getAdminExcessLeaveSummary
        builder.addCase(getAdminExcessLeaveSummary.fulfilled, (state, action) => {
            state.adminExcessLeave = action.payload;
        });

        builder.addCase(logout.fulfilled, () => initialState);
    }
});

export const { clearLeaveError } = leaveSlice.actions;
export default leaveSlice.reducer;
