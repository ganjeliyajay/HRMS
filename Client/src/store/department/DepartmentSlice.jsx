import { createSlice } from "@reduxjs/toolkit";
import { addDepartment, deleteDepartment, getDepartment, getDepartmentById, updateDepartment } from "./DepartmentThunk";

const departmentSlice = createSlice({
    name: 'department',
    initialState: {
        dep_loading: false,
        dep_error: null,
        department: [],
        singleDepartment: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(addDepartment.pending, (state, action) => {
                state.dep_loading = true;
                state.dep_error = null;
            })
            .addCase(addDepartment.fulfilled, (state, action) => {
                state.dep_loading = false;
                state.department = action.payload;
            })
            .addCase(addDepartment.rejected, (state, action) => {
                state.dep_loading = false;
                state.dep_error = action.payload
            })


            //get Department
            .addCase(getDepartment.pending, (state) => {
                state.dep_loading = true
            })
            .addCase(getDepartment.fulfilled, (state, action) => {
                state.dep_loading = false
                state.department = action.payload
            })
            .addCase(getDepartment.rejected, (state, action) => {
                state.dep_loading = false
                state.dep_error = action.payload
            })


            //getDepartmentById
            .addCase(getDepartmentById.pending, (state) => {
                state.dep_loading = true
            })
            .addCase(getDepartmentById.fulfilled, (state, action) => {
                state.dep_loading = false,
                    state.singleDepartment = action.payload
            })
            .addCase(getDepartmentById.rejected, (state, action) => {
                state.dep_loading = false,
                    state.dep_error = action.payload
            })

            //updateDepartment
            .addCase(updateDepartment.pending, (state) => {
                state.dep_loading = true
            })
            .addCase(updateDepartment.fulfilled, (state, action) => {
                state.dep_loading = false
                state.singleDepartment = null
            })
            .addCase(updateDepartment.rejected, (state, action) => {
                state.dep_loading = false
                state.dep_error = action.payload
            })


            //deleteDepartment
            .addCase(deleteDepartment.pending, (state) => {
                state.dep_loading = true
            })
            .addCase(deleteDepartment.fulfilled, (state, action) => {
                state.dep_loading = false;
                state.singleDepartment = null;

            })
            .addCase(deleteDepartment.rejected, (state, action) => {
                state.dep_loading = false
                state.dep_error = action.payload
            })
    }

})

export default departmentSlice.reducer