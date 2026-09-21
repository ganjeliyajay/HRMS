import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

export const getAdminDashboard = createAsyncThunk("dashboard/admin", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get("dashboard/admin");
        return res.data.dashboard;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const getEmployeeDashboard = createAsyncThunk("dashboard/employee", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get("employees/dashboard/me");
        return res.data.dashboard;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});
