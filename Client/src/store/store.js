import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./auth/AuthSlice";
import departmentSlice from "./department/DepartmentSlice";
import employeeSlice from "./employees/EmployeesSlice";
import attendanceSlice from "./attendance/AttendanceSlice";
import leaveSlice from "./leaves/LeaveSlice";
import salarySlice from "./salary/SalarySlice";
import payrollSlice from "./payroll/PayrollSlice";
import dashboardSlice from "./dashboard/DashboardSlice";

export const store = configureStore({
    reducer: {
        auth: authSlice,
        department: departmentSlice,
        employee: employeeSlice,
        attendance: attendanceSlice,
        leave: leaveSlice,
        salary: salarySlice,
        payroll: payrollSlice,
        dashboard: dashboardSlice
    }
});

export default store;