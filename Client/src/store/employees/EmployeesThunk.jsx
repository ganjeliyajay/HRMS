import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

// Helper to convert object to FormData if needed
const toFormData = (data) => {
    if (data instanceof FormData) return data;
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
        if (data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
        }
    });
    return formData;
};

export const addEmployees = createAsyncThunk("employee/add", async (formData, { rejectWithValue }) => {
    try {
        const body = toFormData(formData);
        const res = await API.post("employees/add", body, {
            headers: { "Content-Type": "multipart/form-data" }
        });
        return res.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const getEmployees = createAsyncThunk("employee/getAll", async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get("employees", { params });
        return res.data.employees;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const getEmployee = createAsyncThunk("employee/getOne", async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`employees/${id}`);
        return res.data.employee;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const updateEmployee = createAsyncThunk("employee/update", async ({ id, formData }, { rejectWithValue }) => {
    try {
        const body = toFormData(formData);
        const res = await API.put(`employees/${id}`, body, {
            headers: { "Content-Type": "multipart/form-data" }
        });
        return res.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const deleteEmployee = createAsyncThunk("employee/delete", async (id, { rejectWithValue }) => {
    try {
        const res = await API.delete(`employees/${id}`);
        return { id, ...res.data };
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const getMyProfile = createAsyncThunk("employee/profile/me", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get("employees/profile/me");
        return res.data.employee;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const updateMyProfile = createAsyncThunk("employee/updateProfile", async (formData, { rejectWithValue }) => {
    try {
        const body = toFormData(formData);
        const res = await API.put("employees/profile/me", body, {
            headers: { "Content-Type": "multipart/form-data" }
        });
        return res.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});

export const changeMyPassword = createAsyncThunk("employee/changePassword", async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
        const res = await API.patch("employees/profile/password", { oldPassword, newPassword });
        return res.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message });
    }
});