import { createSlice } from "@reduxjs/toolkit";
import {
    getAllSalaries,
    getEmployeeSalary,
    getMySalary,
    updateEmployeeSalary
} from "./SalaryThunk";
import { logout } from "../auth/AuthThunk";

const initialState = {
    employeesSalaries: [],
    salaryStats: {
        totalPayroll: 0,
        totalCount: 0,
        averageSalary: 0,
        highEarnersCount: 0
    },
    singleEmployeeSalary: null,
    mySalary: null,
    loading: false,
    error: null
};

const salarySlice = createSlice({
    name: "salary",
    initialState,
    reducers: {
        clearSalaryError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        // getAllSalaries
        builder.addCase(getAllSalaries.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(getAllSalaries.fulfilled, (state, action) => {
            state.loading = false;
            state.employeesSalaries = action.payload?.employees || [];
            if (action.payload?.stats) {
                state.salaryStats = action.payload.stats;
            }
        });
        builder.addCase(getAllSalaries.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || "Failed to fetch salaries";
        });

        // getEmployeeSalary
        builder.addCase(getEmployeeSalary.fulfilled, (state, action) => {
            state.singleEmployeeSalary = action.payload;
        });

        // updateEmployeeSalary
        builder.addCase(updateEmployeeSalary.fulfilled, (state, action) => {
            const updated = action.payload?.salary;
            if (updated) {
                state.employeesSalaries = state.employeesSalaries.map(emp => {
                    if (emp._id === updated.employeeId) {
                        return { ...emp, salary: updated.netSalary, salaryDetails: updated };
                    }
                    return emp;
                });
            }
        });

        // getMySalary
        builder.addCase(getMySalary.fulfilled, (state, action) => {
            state.mySalary = action.payload;
        });

        builder.addCase(logout.fulfilled, () => initialState);
    }
});

export const { clearSalaryError } = salarySlice.actions;
export default salarySlice.reducer;
