import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

// Auth
import Login from "../pages/auth/Login";

// Layouts
import AdminLayout from "../layouts/AdminLayout";
import EmployeeLayout from "../layouts/EmployeeLayout";

// Routes
import PrivateRoutes from "./PrivateRoutes";
import RoleBaseRoutes from "./RoleBaseRoutes";

// Admin Pages
import Dashboard from '../pages/admin/Dashboard'
import DepartmentList from "../pages/admin/department/DepartmentList";
import AddDepartment from "../pages/admin/department/AddDepartment";
import EditDepartment from "../pages/admin/department/EditDepartment";

import EmployeesList from "../pages/admin/employees/EmployeesList";
import AddEmployees from "../pages/admin/employees/AddEmployees";
import EditEmployees from "../pages/admin/employees/EditEmployees";
import ViewEmloyee from "../pages/admin/employees/ViewEmployee";

import AttendanceDashboard from "../pages/admin/attendance/AttendanceDashboard";
import LatePenaltiesDashboard from "../pages/admin/penalties/LatePenaltiesDashboard";
import SalaryDashboard from "../pages/admin/salary/SalaryDashboard";
import LeavesDashboard from "../pages/admin/leaves/LeavesDashboard";
import HolidayManagement from "../pages/admin/holidays/HolidayManagement";
import ReportsDashboard from "../pages/admin/reports/ReportsDashboard";
import AnnouncementsDashboard from "../pages/admin/announcements/AnnouncementsDashboard";

import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import EmployeeProfile from "../pages/employee/EmployeeProfile";
import EmployeeAttendance from "../pages/employee/EmployeeAttendance";
import EmployeeLatePenalties from "../pages/employee/EmployeeLatePenalties";
import EmployeeLeaves from "../pages/employee/EmployeeLeaves";
import EmployeePayslips from "../pages/employee/EmployeePayslips";

// Public Landing Page
import LandingPage from "../pages/landing/LandingPage";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<Login />} />

        {/* Admin */}

        <Route
          path="/admin-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes role={["admin"]}>
                <AdminLayout />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={<Dashboard />} />

          <Route path="departments" element={<DepartmentList />} />
          <Route path="add-department" element={<AddDepartment />} />
          <Route path="edit-department/:id" element={<EditDepartment />} />

          <Route path="employees" element={<EmployeesList />} />
          <Route path="add-employees" element={<AddEmployees />} />
          <Route path="employees/:id" element={<ViewEmloyee />} />
          <Route
            path="employees/edit-employee/:id"
            element={<EditEmployees />}
          />

          <Route path="attendance" element={<AttendanceDashboard />} />
          <Route path="late-penalties" element={<LatePenaltiesDashboard />} />
          <Route path="salary" element={<SalaryDashboard />} />
          <Route path="leaves" element={<LeavesDashboard />} />
          <Route path="holidays" element={<HolidayManagement />} />
          <Route path="reports" element={<ReportsDashboard />} />
          <Route path="announcements" element={<AnnouncementsDashboard />} />
        </Route>

        {/* Employee */}

        <Route
          path="/employee-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes role={["employee"]}>
                <EmployeeLayout />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={<EmployeeDashboard />} />
          <Route path="profile" element={<EmployeeProfile />} />
          <Route path="attendance" element={<EmployeeAttendance />} />
          <Route path="late-penalties" element={<EmployeeLatePenalties />} />
          <Route path="leaves" element={<EmployeeLeaves />} />
          <Route path="payslips" element={<EmployeePayslips />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;