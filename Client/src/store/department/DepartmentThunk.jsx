import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

export const addDepartment = createAsyncThunk('add_dep', async ({ formData }, { rejectWithValue }) => {
    try {
        const res = await API.post(`department/add`, formData)
        
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getDepartment = createAsyncThunk('get', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`department`)
        return res.data.department
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getDepartmentById = createAsyncThunk('getDepartmentByID', async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`department/${id}`)
        return res.data.department
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const updateDepartment = createAsyncThunk('update', async ({ id, formData }, { rejectWithValue }) => {
    try {
        console.log(id, formData)
        const res = await API.put(`department/edit/${id}`, formData)
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const deleteDepartment = createAsyncThunk('deleteDepartment', async (id, { rejectWithValue }) => {
    try {
        const res = await API.delete(`department/delete/${id}`)
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })

    }
})