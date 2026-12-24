import { createSlice } from "@reduxjs/toolkit";
import { addEmployees, changeMyPassword, deleteEmployee, getEmployee, getEmployees, getMyProfile, updateEmployee, updateMyProfile } from "./EmployeesThunk"
import { logout } from "../auth/AuthThunk";

const initialState = {
    emp_loading: false,
    emp_error: null,
    employees: [],
    singleEmployee: null
};

const employeeSlice = createSlice({
    name: 'employee',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(addEmployees.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(addEmployees.fulfilled, (state, action) => {
                state.emp_loading = false
            })
            .addCase(addEmployees.rejected, (state, action) => {
                state.emp_error = action.payload
                state.emp_loading = false
            })


            //getEmployees
            .addCase(getEmployees.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(getEmployees.fulfilled, (state, action) => {
                state.emp_loading = false
                state.employees = action.payload
            })
            .addCase(getEmployees.rejected, (state, action) => {
                state.emp_loading = false
                state.emp_error = action.payload
            })

            //getSingleEmployee
            .addCase(getEmployee.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(getEmployee.fulfilled, (state, action) => {
                state.emp_loading = false
                state.singleEmployee = action.payload
            })
            .addCase(getEmployee.rejected, (state, action) => {
                state.emp_loading = false
                state.emp_error = action.payload
            })

            //updateEmployee
            .addCase(updateEmployee.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(updateEmployee.fulfilled, (state) => {
                state.emp_loading = false;
                state.singleEmployee = null;
            })
            .addCase(updateEmployee.rejected, (state, action) => {
                state.emp_loading = false
                state.emp_error = action.payload
            })

            //deleteEmployee
            .addCase(deleteEmployee.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(deleteEmployee.fulfilled, (state) => {
                state.emp_loading = false;
                state.singleEmployee = null;
            })
            .addCase(deleteEmployee.rejected, (state, action) => {
                state.emp_loading = false;
                state.emp_error = action.payload;
            })


            //employee/profile/me
            .addCase(getMyProfile.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(getMyProfile.fulfilled, (state, action) => {
                state.emp_loading = false;
                state.singleEmployee = action.payload;
            })
            .addCase(getMyProfile.rejected, (state, action) => {
                state.emp_loading = false;
                state.emp_error = action.payload;
            })

            .addCase(updateMyProfile.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(updateMyProfile.fulfilled, (state, action) => {
                state.emp_loading = false;
                if (action.payload?.employee) {
                    state.singleEmployee = action.payload.employee;
                }
            })
            .addCase(updateMyProfile.rejected, (state, action) => {
                state.emp_loading = false;
                state.emp_error = action.payload;
            })

            .addCase(changeMyPassword.pending, (state) => {
                state.emp_loading = true;
                state.emp_error = null;
            })
            .addCase(changeMyPassword.fulfilled, (state) => {
                state.emp_loading = false;
            })
            .addCase(changeMyPassword.rejected, (state, action) => {
                state.emp_loading = false;
                state.emp_error = action.payload;
            })

            .addCase(logout.fulfilled, () => initialState)

    }
})

export default employeeSlice.reducer