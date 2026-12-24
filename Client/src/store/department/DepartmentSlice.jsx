import { createSlice } from "@reduxjs/toolkit";
import { addDepartment, deleteDepartment, getDepartment, getDepartmentById, updateDepartment } from "./DepartmentThunk";
import { logout } from "../auth/AuthThunk";

const initialState = {
    dep_loading: false,
    dep_error: null,
    department: [],
    singleDepartment: null
};

const departmentSlice = createSlice({
    name: "department",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(addDepartment.pending, (state) => {
                state.dep_loading = true;
                state.dep_error = null;
            })
            .addCase(addDepartment.fulfilled, (state, action) => {
                state.dep_loading = false;
                const created = action.payload?.department;
                if (created && Array.isArray(state.department)) {
                    const exists = state.department.some((d) => d._id === created._id);
                    if (!exists) {
                        state.department = [created, ...state.department];
                    }
                }
            })
            .addCase(addDepartment.rejected, (state, action) => {
                state.dep_loading = false;
                state.dep_error = action.payload;
            })

            // getDepartment
            .addCase(getDepartment.pending, (state) => {
                state.dep_loading = true;
                state.dep_error = null;
            })
            .addCase(getDepartment.fulfilled, (state, action) => {
                state.dep_loading = false;
                state.department = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(getDepartment.rejected, (state, action) => {
                state.dep_loading = false;
                state.dep_error = action.payload;
            })

            // getDepartmentById
            .addCase(getDepartmentById.pending, (state) => {
                state.dep_loading = true;
                state.dep_error = null;
            })
            .addCase(getDepartmentById.fulfilled, (state, action) => {
                state.dep_loading = false;
                state.singleDepartment = action.payload;
            })
            .addCase(getDepartmentById.rejected, (state, action) => {
                state.dep_loading = false;
                state.dep_error = action.payload;
            })

            // updateDepartment
            .addCase(updateDepartment.pending, (state) => {
                state.dep_loading = true;
                state.dep_error = null;
            })
            .addCase(updateDepartment.fulfilled, (state) => {
                state.dep_loading = false;
                state.singleDepartment = null;
            })
            .addCase(updateDepartment.rejected, (state, action) => {
                state.dep_loading = false;
                state.dep_error = action.payload;
            })

            // deleteDepartment
            .addCase(deleteDepartment.pending, (state) => {
                state.dep_loading = true;
                state.dep_error = null;
            })
            .addCase(deleteDepartment.fulfilled, (state) => {
                state.dep_loading = false;
                state.singleDepartment = null;
            })
            .addCase(deleteDepartment.rejected, (state, action) => {
                state.dep_loading = false;
                state.dep_error = action.payload;
            })

            .addCase(logout.fulfilled, () => initialState);
    }
});

export default departmentSlice.reducer;
