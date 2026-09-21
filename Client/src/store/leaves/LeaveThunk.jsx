import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

export const applyLeave = createAsyncThunk("leaves/apply", async (leaveData, { rejectWithValue }) => {
    try {
        const res = await API.post("leaves", leaveData);
        return res.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const getMyLeaves = createAsyncThunk("leaves/getMy", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get("leaves/my");
        return res.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const getAllLeaves = createAsyncThunk("leaves/getAll", async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get("leaves", { params });
        return res.data.leaves;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const approveLeave = createAsyncThunk("leaves/approve", async ({ id, adminComment }, { rejectWithValue }) => {
    try {
        const res = await API.put(`leaves/${id}/approve`, { adminComment });
        return res.data.leave;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const rejectLeave = createAsyncThunk("leaves/reject", async ({ id, adminComment }, { rejectWithValue }) => {
    try {
        const res = await API.put(`leaves/${id}/reject`, { adminComment });
        return res.data.leave;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const cancelLeave = createAsyncThunk("leaves/cancel", async (id, { rejectWithValue }) => {
    try {
        const res = await API.delete(`leaves/${id}`);
        return { id, ...res.data };
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});
