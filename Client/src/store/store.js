import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { setUnauthorizedHandler } from "../services/axios";
import authSlice, { expireSession } from "./auth/AuthSlice";
import departmentSlice from "./department/DepartmentSlice";
import employeeSlice from "./employees/EmployeesSlice";
import attendanceSlice from "./attendance/AttendanceSlice";
import leaveSlice from "./leaves/LeaveSlice";
import salarySlice from "./salary/SalarySlice";
import payrollSlice from "./payroll/PayrollSlice";
import dashboardSlice from "./dashboard/DashboardSlice";
import holidaySlice from "./holidays/HolidaySlice";

const appReducer = combineReducers({
    auth: authSlice,
    department: departmentSlice,
    employee: employeeSlice,
    attendance: attendanceSlice,
    leave: leaveSlice,
    salary: salarySlice,
    payroll: payrollSlice,
    dashboard: dashboardSlice,
    holiday: holidaySlice
});

const rootReducer = (state, action) => {
    if (action.type === expireSession.type) {
        return appReducer(undefined, action);
    }
    return appReducer(state, action);
};

export const store = configureStore({
    reducer: rootReducer
});

setUnauthorizedHandler((details) => {
    if (store.getState()?.auth?.user) {
        store.dispatch(expireSession(details));
    }
});

export default store;
