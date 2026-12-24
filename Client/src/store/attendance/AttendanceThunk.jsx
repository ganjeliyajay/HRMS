import { createAsyncThunk } from "@reduxjs/toolkit";
import API from '../../services/axios'
import { toThunkError } from '../../utils/thunkError'

export const checkIn = createAsyncThunk('attendance/check-in', async (_, { rejectWithValue }) => {
    try {
        const res = await API.post('attendance/check-in')
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const checkOut = createAsyncThunk('attendance/check-out', async (_, { rejectWithValue }) => {
    try {
        const res = await API.put('attendance/check-out')
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getMyAttendance = createAsyncThunk('attendance/my-attendance', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/me')
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getAllAttendance = createAsyncThunk('attendance/all-attendance', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance')
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getAttendanceByEmployee = createAsyncThunk('attendance/employee-attendance', async (id, { rejectWithValue }) => {
    try {
        const res = await API.get(`attendance/${id}`)
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getMyLateSummary = createAsyncThunk('attendance/my-late-summary', async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/late-summary/me', { params })
        return res.data.summary
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getAdminLateTracking = createAsyncThunk('attendance/admin-late-tracking', async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/late-summary/admin', { params })
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const waivePenalty = createAsyncThunk('attendance/waive-penalty', async ({ id, waiverReason }, { rejectWithValue }) => {
    try {
        const res = await API.put(`attendance/penalties/${id}/waive`, { waiverReason })
        return res.data.penalty
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getLatePolicy = createAsyncThunk('attendance/get-policy', async (_, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/policy')
        return res.data.policy
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getMyLatePenalties = createAsyncThunk('attendance/my-late-penalties', async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/late-penalties/me', { params })
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const getAdminLatePenalties = createAsyncThunk('attendance/admin-late-penalties', async (params = {}, { rejectWithValue }) => {
    try {
        const res = await API.get('attendance/late-penalties/admin', { params })
        return res.data
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})

export const updateLatePolicy = createAsyncThunk('attendance/update-policy', async (policyData, { rejectWithValue }) => {
    try {
        const res = await API.put('attendance/policy', policyData)
        return res.data.policy
    } catch (error) {
        return rejectWithValue(toThunkError(error))
    }
})
