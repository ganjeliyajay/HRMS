import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

export const addEmployees = createAsyncThunk('employee/add', async (formData, { rejectWithValue }) => {
    try {
        const res = await API.post(`employees/add`, formData, {
            headers: { "Content-Type": "multipart/form-data" }})
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getEmployees = createAsyncThunk('employee/getAll', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`employees`)
        return res.data.employees
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getEmployee = createAsyncThunk('employee/getOne', async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`employees/${id}`)
        return res.data.employee
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const updateEmployee = createAsyncThunk('employee/update', async ({ id, formData }, { rejectWithValue }) => {
    try {
        const res = await API.put(`employees/${id}`, formData)
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const deleteEmployee = createAsyncThunk('employee/delete', async (id, { rejectWithValue }) => {
    try {
        const res = await API.delete(`employees/${id}`)
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })

    }
})


export const getMyProfile = createAsyncThunk('employee/profile/me', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`employees/profile/me`)
        return res.data.employee
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})