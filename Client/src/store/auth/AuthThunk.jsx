import { createAsyncThunk } from "@reduxjs/toolkit"
import API from "../../services/axios"

export const authLogin = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
    try {
        const res = await API.post(`/auth/login`, data)
        return res.data
    } catch (error) {
        return rejectWithValue(
            error.response?.data || { message: error.message }
        );
    }
})

export const verifyUser = createAsyncThunk('auth/verifyUser', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`/auth/verify`)
        return res.data
    } catch (error) {
        return rejectWithValue(
            error.response?.data || { message: error.message }
        );
    }
})

export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`/auth/logout`)
        return res.data
    } catch (error) {
        return rejectWithValue(
            error.response?.data || { message: error.message }
        );
    }
})
