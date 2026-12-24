import { createSlice } from "@reduxjs/toolkit";
import { getAdminDashboard, getEmployeeDashboard } from "./DashboardThunk";
import { logout } from "../auth/AuthThunk";

const initialState = {
    adminStats: null,
    employeeStats: null,
    loading: false,
    error: null
};

const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        clearDashboardError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        // getAdminDashboard
        builder.addCase(getAdminDashboard.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(getAdminDashboard.fulfilled, (state, action) => {
            state.loading = false;
            state.adminStats = action.payload;
        });
        builder.addCase(getAdminDashboard.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch admin dashboard";
        });

        // getEmployeeDashboard
        builder.addCase(getEmployeeDashboard.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(getEmployeeDashboard.fulfilled, (state, action) => {
            state.loading = false;
            state.employeeStats = action.payload;
        });
        builder.addCase(getEmployeeDashboard.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch employee dashboard";
        });

        builder.addCase(logout.fulfilled, () => initialState);
    }
});

export const { clearDashboardError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
