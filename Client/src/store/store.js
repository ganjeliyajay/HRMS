import { configureStore } from '@reduxjs/toolkit'
import authSlice from './auth/AuthSlice'
import departmentSlice from './department/DepartmentSlice'
import employeeSlice from './employees/EmployeesSlice'
import attendanceSlice from './attendance/AttendanceSlice'

export const store = configureStore({
    reducer: {
        auth: authSlice,
        department: departmentSlice,
        employee: employeeSlice,
        attendance: attendanceSlice
    }
})