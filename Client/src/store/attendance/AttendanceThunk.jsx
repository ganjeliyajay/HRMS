import { createAsyncThunk } from "@reduxjs/toolkit";
import API from '../../services/axios'

export const checkIn = createAsyncThunk('attendance/check-in', async (_, { rejectWithValue }) => {
    try {
        const res = await API.post('attendance/check-in')
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const checkOut = createAsyncThunk('attendance/check-out', async (_, { rejectWithValue }) => {
    try {
        const res = await API.put('attendance/check-out')
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getMyAttendance = createAsyncThunk('attendance/my-attendance', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/me')
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getAllAttendance = createAsyncThunk('attendance/all-attendance', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance')
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})

export const getAttendanceByEmployee = createAsyncThunk('attendance/employee-attendance', async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`attendance/${id}`)
        return res.data
    } catch (error) {
        return rejectWithValue(error.response?.data || { message: error.message })
    }
})
