import { createSlice } from "@reduxjs/toolkit";
import { authLogin, logout, verifyUser } from "./AuthThunk";

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        loading: false,
        error: null,
        user: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(authLogin.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(authLogin.fulfilled, (state, action) => {
                state.loading = false
                state.user = action.payload.user
            })
            .addCase(authLogin.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload.message
            })


            //verify user
            .addCase(verifyUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(verifyUser.fulfilled, (state, action) => {
                state.loading = false
                state.user = action.payload.user
            })
            .addCase(verifyUser.rejected, (state, action) => {
                state.loading = false
                state.user = null
                state.error = action.payload?.message || null
            })


            //logout
            .addCase(logout.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(logout.fulfilled, (state, action) => {
                state.loading = false
                state.user = null
                state.error = null
            })
            .addCase(logout.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload.message
            })
    }
})

export default authSlice.reducer