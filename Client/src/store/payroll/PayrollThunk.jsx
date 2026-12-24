import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";
import { toThunkError } from "../../utils/thunkError";

export const generatePayroll = createAsyncThunk("payroll/generate", async ({ month, year }, { rejectWithValue }) => {
    try {
        const res = await API.post("payroll/generate", { month, year });
        return res.data;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const getAllPayroll = async (params = {}) => {
    const res = await API.get("payroll", { params });
    return res.data;
};

export const fetchAllPayroll = createAsyncThunk("payroll/getAll", async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get("payroll", { params });
        return res.data;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const markPaymentStatus = createAsyncThunk("payroll/markPayment", async ({ id, paymentStatus }, { rejectWithValue }) => {
    try {
        const res = await API.put(`payroll/${id}/pay`, { paymentStatus });
        return res.data.payroll;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const getMyPayroll = createAsyncThunk("payroll/getMy", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get("payroll/my");
        return res.data.payrolls;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const getPayslipDetails = createAsyncThunk("payroll/getPayslip", async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`payroll/${id}/payslip`);
        return res.data.payslip;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const recalculatePayroll = createAsyncThunk("payroll/recalculate", async (id, { rejectWithValue }) => {
    try {
        const res = await API.post(`payroll/${id}/recalculate`);
        return res.data.payroll;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});
