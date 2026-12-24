import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";
import { toThunkError } from "../../utils/thunkError";

export const getAllSalaries = createAsyncThunk("salary/getAll", async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get("salary", { params });
        return res.data;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const getEmployeeSalary = createAsyncThunk("salary/getEmployeeSalary", async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`salary/employee/${id}`);
        return res.data;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const updateEmployeeSalary = createAsyncThunk("salary/update", async ({ id, salaryData }, { rejectWithValue }) => {
    try {
        const res = await API.put(`salary/employee/${id}`, salaryData);
        return res.data;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});

export const getMySalary = createAsyncThunk("salary/getMy", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get("salary/my");
        return res.data;
    } catch (error) {
        return rejectWithValue(toThunkError(error));
    }
});
