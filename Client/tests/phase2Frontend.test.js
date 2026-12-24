import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const testsDir = path.dirname(
    new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")
);
const clientRoot = path.resolve(testsDir, "..");
const require = createRequire(path.join(clientRoot, "package.json"));
const esbuild = require("esbuild");

const outDir = path.join(clientRoot, ".tmp-test-bundle");
fs.mkdirSync(outDir, { recursive: true });
const barrelEntry = path.join(outDir, "phase2_barrel.jsx");
const barrelOut = path.join(outDir, "phase2_barrel.cjs");

const toPosix = (p) => p.replace(/\\/g, "/");

fs.writeFileSync(
    barrelEntry,
    `
export {
    default as API,
    resolveApiBaseUrl,
    shouldTriggerSessionExpiry,
    setUnauthorizedHandler,
} from "${toPosix(path.join(clientRoot, "src/services/axios.js"))}";
export { store as appStore } from "${toPosix(path.join(clientRoot, "src/store/store.js"))}";
export { toThunkError } from "${toPosix(path.join(clientRoot, "src/utils/thunkError.js"))}";
export * from "${toPosix(path.join(clientRoot, "src/store/auth/AuthThunk.jsx"))}";
export { default as authReducer, clearAuthError, expireSession } from "${toPosix(path.join(clientRoot, "src/store/auth/AuthSlice.jsx"))}";
export { default as Login } from "${toPosix(path.join(clientRoot, "src/pages/auth/Login.jsx"))}";
export { default as departmentReducer } from "${toPosix(path.join(clientRoot, "src/store/department/DepartmentSlice.jsx"))}";
export * from "${toPosix(path.join(clientRoot, "src/store/department/DepartmentThunk.jsx"))}";
export { default as employeeReducer } from "${toPosix(path.join(clientRoot, "src/store/employees/EmployeesSlice.jsx"))}";
export * from "${toPosix(path.join(clientRoot, "src/store/employees/EmployeesThunk.jsx"))}";
export { default as leaveReducer } from "${toPosix(path.join(clientRoot, "src/store/leaves/LeaveSlice.jsx"))}";
export * from "${toPosix(path.join(clientRoot, "src/store/leaves/LeaveThunk.jsx"))}";
export { default as attendanceReducer } from "${toPosix(path.join(clientRoot, "src/store/attendance/AttendanceSlice.jsx"))}";
export * from "${toPosix(path.join(clientRoot, "src/store/attendance/AttendanceThunk.jsx"))}";
export { default as payrollReducer } from "${toPosix(path.join(clientRoot, "src/store/payroll/PayrollSlice.jsx"))}";
export * from "${toPosix(path.join(clientRoot, "src/store/payroll/PayrollThunk.jsx"))}";
export { default as salaryReducer } from "${toPosix(path.join(clientRoot, "src/store/salary/SalarySlice.jsx"))}";
export { default as dashboardReducer } from "${toPosix(path.join(clientRoot, "src/store/dashboard/DashboardSlice.jsx"))}";
export { default as holidayReducer } from "${toPosix(path.join(clientRoot, "src/store/holidays/HolidaySlice.jsx"))}";
export { default as PrivateRoutes } from "${toPosix(path.join(clientRoot, "src/routes/PrivateRoutes.jsx"))}";
export { default as RoleBaseRoutes } from "${toPosix(path.join(clientRoot, "src/routes/RoleBaseRoutes.jsx"))}";
export { default as ErrorBoundary } from "${toPosix(path.join(clientRoot, "src/components/common/ErrorBoundary.jsx"))}";
export { default as EmployeeAttendance } from "${toPosix(path.join(clientRoot, "src/pages/employee/EmployeeAttendance.jsx"))}";
export { configureStore } from "@reduxjs/toolkit";
export { AxiosError } from "axios";
export * as React from "react";
export { renderToStaticMarkup } from "react-dom/server";
export { Provider } from "react-redux";
export { MemoryRouter, Routes, Route } from "react-router-dom";
`
);

await esbuild.build({
    entryPoints: [barrelEntry],
    outfile: barrelOut,
    bundle: true,
    format: "cjs",
    platform: "node",
    jsx: "automatic",
    nodePaths: [path.join(clientRoot, "node_modules")],
    define: {
        "import.meta.env": JSON.stringify({ VITE_API: "http://localhost:4040/hrms" }),
    },
});

const mod = require(barrelOut);
fs.rmSync(outDir, { recursive: true, force: true });

const {
    API,
    resolveApiBaseUrl,
    shouldTriggerSessionExpiry,
    appStore,
    toThunkError,
    authLogin,
    verifyUser,
    logout,
    authReducer,
    clearAuthError,
    expireSession,
    Login,
    departmentReducer,
    addDepartment,
    getDepartment,
    employeeReducer,
    leaveReducer,
    applyLeave,
    approveLeave,
    attendanceReducer,
    payrollReducer,
    generatePayroll,
    salaryReducer,
    dashboardReducer,
    holidayReducer,
    PrivateRoutes,
    RoleBaseRoutes,
    ErrorBoundary,
    EmployeeAttendance,
    configureStore,
    AxiosError,
    React,
    renderToStaticMarkup,
    Provider,
    MemoryRouter,
    Routes,
    Route,
} = mod;

const createFullStore = (preloadedState) =>
    configureStore({
        reducer: {
            auth: authReducer,
            department: departmentReducer,
            employee: employeeReducer,
            leave: leaveReducer,
            attendance: attendanceReducer,
            payroll: payrollReducer,
            salary: salaryReducer,
            dashboard: dashboardReducer,
            holiday: holidayReducer,
        },
        preloadedState,
    });

describe("Phase 2 Frontend Regression Tests", () => {
    it("1. Auth hydration flag prevents deep-link redirect race before verifyUser finishes", async () => {
        const store = createFullStore();
        assert.equal(store.getState().auth.initialized, false);

        const renderProtectedRoute = () =>
            renderToStaticMarkup(
                React.createElement(
                    Provider,
                    { store },
                    React.createElement(
                        MemoryRouter,
                        { initialEntries: ["/employee-dashboard/leaves"] },
                        React.createElement(
                            Routes,
                            null,
                            React.createElement(Route, {
                                path: "/login",
                                element: React.createElement("div", null, "LOGIN_PAGE"),
                            }),
                            React.createElement(Route, {
                                path: "/employee-dashboard/leaves",
                                element: React.createElement(
                                    PrivateRoutes,
                                    null,
                                    React.createElement("div", null, "PROTECTED_LEAVES")
                                ),
                            })
                        )
                    )
                )
            );

        // Before verifyUser finishes: shows loading state instead of redirecting
        const loadingHtml = renderProtectedRoute();
        assert.match(loadingHtml, /Loading/i);
        assert.doesNotMatch(loadingHtml, /PROTECTED_LEAVES/);

        API.defaults.adapter = async (config) => {
            throw new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, {}, {
                status: 401,
                statusText: "Unauthorized",
                headers: {},
                config,
                data: { success: false, message: "Not authenticated" },
            });
        };

        await store.dispatch(verifyUser());
        assert.equal(store.getState().auth.initialized, true);
        assert.equal(store.getState().auth.user, null);

        // After verifyUser settles unauthenticated: no Loading... and no protected UI
        const afterUnauthHtml = renderProtectedRoute();
        assert.doesNotMatch(afterUnauthHtml, /Loading/i);
        assert.doesNotMatch(afterUnauthHtml, /PROTECTED_LEAVES/);

        // When authenticated: renders protected children
        store.dispatch(
            authLogin.fulfilled(
                { user: { _id: "u1", role: "employee" } },
                "req-auth",
                { email: "e@co.com", password: "pw" }
            )
        );
        const authedHtml = renderProtectedRoute();
        assert.match(authedHtml, /PROTECTED_LEAVES/);
    });

    it("2. RoleBaseRoutes enforces authorized roles cleanly once initialized", () => {
        const renderRoleRoute = (userRole) => {
            const store = createFullStore({
                auth: {
                    loading: false,
                    initialized: true,
                    user: { _id: "u1", name: "User", role: userRole },
                    error: null,
                    errorStatus: null,
                    errorType: null,
                    isNetworkError: false,
                },
            });

            return renderToStaticMarkup(
                React.createElement(
                    Provider,
                    { store },
                    React.createElement(
                        MemoryRouter,
                        { initialEntries: ["/admin-dashboard"] },
                        React.createElement(
                            Routes,
                            null,
                            React.createElement(Route, {
                                path: "/admin-dashboard",
                                element: React.createElement(
                                    RoleBaseRoutes,
                                    { role: ["admin"] },
                                    React.createElement("div", null, "ADMIN_ONLY")
                                ),
                            })
                        )
                    )
                )
            );
        };

        assert.doesNotMatch(renderRoleRoute("employee"), /ADMIN_ONLY/);
        assert.match(renderRoleRoute("admin"), /ADMIN_ONLY/);
    });

    it("3. logout.fulfilled resets all feature slices to prevent cross-account data leaks", async () => {
        API.defaults.adapter = async (config) => ({
            data: { success: true, message: "Logged out" },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        });

        const store = createFullStore({
            auth: {
                loading: false,
                initialized: true,
                user: { _id: "u1", role: "admin" },
                error: null,
                errorStatus: null,
                errorType: null,
                isNetworkError: false,
            },
            department: { dep_loading: false, dep_error: null, department: [{ _id: "d1", dep_name: "HR" }], singleDepartment: null },
            employee: { emp_loading: false, emp_error: null, employees: [{ _id: "e1" }], singleEmployee: { _id: "e1" } },
            leave: {
                loading: false,
                error: null,
                leaves: [{ _id: "l1" }],
                myLeaves: [{ _id: "l1" }],
                leaveBalance: { total: 24, used: 2, remaining: 22, pending: 1 },
                leavePolicy: null,
                myExcessLeave: null,
                adminExcessLeave: null,
            },
            attendance: {
                att_loading: false,
                att_error: null,
                attendance: [{ _id: "a1" }],
                myAttendance: [{ _id: "a1" }],
                employeeAttendance: [],
                myLateSummary: null,
                myLatePenalties: null,
                adminLateTracking: null,
                adminLatePenalties: null,
                latePolicy: null,
            },
            payroll: {
                payrolls: [{ _id: "p1", month: 3, year: 2026 }],
                payrollStats: { totalCount: 1, totalPayrollAmount: 50000, paidCount: 1, pendingCount: 0 },
                myPayrolls: [{ _id: "p1" }],
                selectedPayslip: { _id: "p1" },
                loading: false,
                error: null,
            },
            salary: {
                employeesSalaries: [{ _id: "s1" }],
                salaryStats: { totalPayroll: 50000, totalCount: 1, averageSalary: 50000, highEarnersCount: 0 },
                singleEmployeeSalary: { _id: "s1" },
                mySalary: { _id: "s1" },
                loading: false,
                error: null,
            },
            dashboard: {
                adminStats: { totalEmployees: 10 },
                employeeStats: { totalLeaves: 2 },
                loading: false,
                error: null,
            },
            holiday: { holidays: [{ _id: "h1" }], loading: false, error: null },
        });

        await store.dispatch(logout());
        const state = store.getState();

        assert.equal(state.auth.user, null);
        assert.equal(state.auth.initialized, true);
        assert.deepEqual(state.department.department, []);
        assert.deepEqual(state.employee.employees, []);
        assert.equal(state.employee.singleEmployee, null);
        assert.deepEqual(state.leave.myLeaves, []);
        assert.deepEqual(state.attendance.attendance, []);
        assert.deepEqual(state.payroll.payrolls, []);
        assert.deepEqual(state.salary.employeesSalaries, []);
        assert.equal(state.dashboard.adminStats, null);
        assert.equal(state.dashboard.employeeStats, null);
    });

    it("4. DepartmentSlice.addDepartment clears dep_error on pending and keeps department list as an array", () => {
        const prevState = {
            dep_loading: false,
            dep_error: "Old error",
            department: [{ _id: "d1", dep_name: "Engineering" }],
            singleDepartment: null,
        };
        const pendingState = departmentReducer(
            prevState,
            addDepartment.pending("req1", { formData: { dep_name: "Finance" } })
        );
        assert.equal(pendingState.dep_loading, true);
        assert.equal(pendingState.dep_error, null);

        const nextState = departmentReducer(
            pendingState,
            addDepartment.fulfilled(
                { success: true, department: { _id: "d2", dep_name: "Finance" } },
                "req1",
                { formData: { dep_name: "Finance" } }
            )
        );

        assert.equal(nextState.dep_loading, false);
        assert.equal(nextState.dep_error, null);
        assert.ok(Array.isArray(nextState.department));
        assert.equal(nextState.department.length, 2);
        assert.equal(nextState.department[0].dep_name, "Finance");
    });

    it("5. LeaveSlice.applyLeave avoids NaN on pending counts and rejected handlers reset loading", () => {
        const populated = {
            leaves: [],
            myLeaves: [],
            leaveBalance: {
                total: 24,
                used: 1,
                remaining: 23,
                annual: { total: 24, used: 1, pending: 0, pendingDays: 0, remaining: 23 },
            },
            leavePolicy: null,
            adminExcessLeave: null,
            myExcessLeave: null,
            loading: false,
            error: null,
        };
        const afterApply = leaveReducer(
            populated,
            applyLeave.fulfilled(
                {
                    success: true,
                    leave: { _id: "l10", leaveType: "Sick Leave", totalDays: 2, status: "Pending" },
                },
                "req2",
                {}
            )
        );
        assert.equal(afterApply.myLeaves.length, 1);
        assert.equal(afterApply.leaveBalance.annual.pending, 1);
        assert.equal(afterApply.leaveBalance.annual.pendingDays, 2);
        assert.equal(afterApply.leaveBalance.pending, 1);
        assert.equal(Number.isNaN(afterApply.leaveBalance.pending), false);

        const afterReject = leaveReducer(
            { ...afterApply, loading: true },
            approveLeave.rejected(new Error("Forbidden"), "req3", { id: "l10" }, { message: "Forbidden" })
        );
        assert.equal(afterReject.loading, false);
        assert.equal(afterReject.error, "Forbidden");
    });

    it("6. PayrollSlice.generatePayroll deduplicates generatedRecords by _id", () => {
        const prevState = {
            payrolls: [
                { _id: "p1", month: 3, year: 2026, netSalary: 40000 },
                { _id: "p2", month: 2, year: 2026, netSalary: 39000 },
            ],
            payrollStats: { totalCount: 2, totalPayrollAmount: 79000, paidCount: 0, pendingCount: 2 },
            myPayrolls: [],
            selectedPayslip: null,
            loading: true,
            error: null,
        };

        const nextState = payrollReducer(
            prevState,
            generatePayroll.fulfilled(
                {
                    generatedRecords: [
                        { _id: "p1", month: 3, year: 2026, netSalary: 42500 },
                        { _id: "p3", month: 3, year: 2026, netSalary: 51000 },
                    ],
                },
                "req1",
                { month: 3, year: 2026 }
            )
        );

        assert.equal(nextState.loading, false);
        assert.equal(nextState.payrolls.length, 3);
        const p1 = nextState.payrolls.find((p) => p._id === "p1");
        assert.equal(p1.netSalary, 42500);
    });

    it("7. ErrorBoundary state transition catches runtime errors and renders children safely", () => {
        const derived = ErrorBoundary.getDerivedStateFromError(new Error("Render crash"));
        assert.equal(derived.hasError, true);
        assert.equal(derived.errorMessage, "Render crash");

        const html = renderToStaticMarkup(
            React.createElement(
                ErrorBoundary,
                null,
                React.createElement("div", null, "HEALTHY_APP")
            )
        );
        assert.match(html, /HEALTHY_APP/);
    });

    it("8. EmployeeAttendance renders backend lowercase status badges without crashing", () => {
        const store = createFullStore({
            auth: {
                loading: false,
                initialized: true,
                user: { _id: "u1", name: "EMP", role: "employee" },
                error: null,
                errorStatus: null,
                errorType: null,
                isNetworkError: false,
            },
            attendance: {
                att_loading: false,
                att_error: null,
                attendance: [],
                myAttendance: [
                    {
                        _id: "att1",
                        date: "2026-03-10T00:00:00.000Z",
                        checkIn: "2026-03-10T04:00:00.000Z",
                        checkOut: "2026-03-10T08:30:00.000Z",
                        status: "half_day",
                        workingHours: 4.5,
                    },
                ],
                employeeAttendance: [],
                myLateSummary: null,
                myLatePenalties: null,
                adminLateTracking: null,
                adminLatePenalties: null,
                latePolicy: null,
            },
        });

        const html = renderToStaticMarkup(
            React.createElement(
                Provider,
                { store },
                React.createElement(
                    MemoryRouter,
                    null,
                    React.createElement(EmployeeAttendance)
                )
            )
        );

        assert.match(html, /Half Day/);
        assert.match(html, /Attendance/i);
    });

    it("9. Non-auth thunks preserve normalized Axios network error messages via toThunkError", async () => {
        API.defaults.adapter = async (config) => {
            throw new AxiosError("connect ECONNREFUSED", "ERR_NETWORK", config);
        };

        const store = createFullStore();
        const action = await store.dispatch(getDepartment());
        assert.equal(action.meta.requestStatus, "rejected");
        assert.match(action.payload.message, /Unable to connect to the server/i);
        assert.equal(action.payload.isNetworkError, true);

        const direct = toThunkError(
            new AxiosError("Boom", "ERR_NETWORK", {}),
            "Fallback"
        );
        assert.equal(direct.message, "Boom");
    });

    it("10. authLogin.fulfilled marks auth initialized and clears stale errors", () => {
        const nextState = authReducer(
            {
                loading: true,
                initialized: false,
                error: "Old Error",
                errorStatus: 500,
                errorType: "server",
                isNetworkError: true,
                user: null,
            },
            authLogin.fulfilled(
                { user: { _id: "u2", role: "admin" } },
                "req1",
                { email: "a@b.com", password: "pw" }
            )
        );

        assert.equal(nextState.initialized, true);
        assert.equal(nextState.loading, false);
        assert.equal(nextState.error, null);
        assert.equal(nextState.user.role, "admin");
    });

    it("11. resolveApiBaseUrl uses /hrms in production (never localhost) and preserves localhost in development", () => {
        assert.equal(API.defaults.withCredentials, true);

        // Development fallback preserves localhost
        assert.equal(
            resolveApiBaseUrl({ PROD: false, MODE: "development" }),
            "http://localhost:4040/hrms"
        );
        assert.equal(
            resolveApiBaseUrl({ PROD: false, MODE: "development", VITE_API: "http://localhost:4040/hrms" }),
            "http://localhost:4040/hrms"
        );

        // Production fallback uses /hrms and blocks localhost even if leaked
        assert.equal(
            resolveApiBaseUrl({ PROD: true, MODE: "production" }),
            "/hrms"
        );
        assert.equal(
            resolveApiBaseUrl({ PROD: true, MODE: "production", VITE_API: "http://localhost:4040/hrms" }),
            "/hrms"
        );
        assert.equal(
            resolveApiBaseUrl({ PROD: true, MODE: "production", VITE_API: "http://127.0.0.1:4040/hrms" }),
            "/hrms"
        );
        assert.equal(
            resolveApiBaseUrl({ PROD: true, MODE: "production", VITE_API: "https://hrms-ypet.onrender.com/hrms/" }),
            "https://hrms-ypet.onrender.com/hrms"
        );
    });

    it("12. Global Axios 401 handler expires session and clears feature slices on protected API calls", async () => {
        appStore.dispatch(
            authLogin.fulfilled(
                { user: { _id: "u1", name: "Admin", role: "admin" } },
                "req-login",
                { email: "a@b.com", password: "pw" }
            )
        );
        appStore.dispatch(
            addDepartment.fulfilled(
                { department: { _id: "d1", dep_name: "Ops" } },
                "req-dept",
                { formData: { dep_name: "Ops" } }
            )
        );
        assert.equal(appStore.getState().auth.user.role, "admin");
        assert.equal(appStore.getState().department.department.length, 1);

        API.defaults.adapter = async (config) => {
            throw new AxiosError("Session expired", "ERR_BAD_REQUEST", config, {}, {
                status: 401,
                statusText: "Unauthorized",
                headers: {},
                config,
                data: { success: false, message: "Token expired" },
            });
        };

        await appStore.dispatch(getDepartment());

        const state = appStore.getState();
        assert.equal(state.auth.user, null);
        assert.equal(state.auth.initialized, true);
        assert.equal(state.auth.errorStatus, 401);
        assert.equal(state.auth.error, "Token expired");
        assert.deepEqual(state.department.department, []);
    });

    it("13. Excluded auth lifecycle URLs, 403 Forbidden, and network errors never trigger logout loops", async () => {
        assert.equal(
            shouldTriggerSessionExpiry({ response: { status: 401 }, config: { url: "/auth/login" } }),
            false
        );
        assert.equal(
            shouldTriggerSessionExpiry({ response: { status: 401 }, config: { url: "/auth/verify" } }),
            false
        );
        assert.equal(
            shouldTriggerSessionExpiry({ response: { status: 401 }, config: { url: "auth/logout" } }),
            false
        );
        assert.equal(
            shouldTriggerSessionExpiry({ response: { status: 401 }, config: { url: "employees" } }),
            true
        );
        assert.equal(
            shouldTriggerSessionExpiry({ response: { status: 403 }, config: { url: "employees" } }),
            false
        );
        assert.equal(
            shouldTriggerSessionExpiry({ request: {}, config: { url: "employees" } }),
            false
        );

        appStore.dispatch(
            authLogin.fulfilled(
                { user: { _id: "u2", name: "Emp", role: "employee" } },
                "req-login-2",
                { email: "e@b.com", password: "pw" }
            )
        );

        // 403 authorization error on protected route must keep user logged in
        API.defaults.adapter = async (config) => {
            throw new AxiosError("Forbidden", "ERR_BAD_REQUEST", config, {}, {
                status: 403,
                statusText: "Forbidden",
                headers: {},
                config,
                data: { success: false, message: "Admin access required" },
            });
        };
        await appStore.dispatch(getDepartment());
        assert.equal(appStore.getState().auth.user?._id, "u2");

        // Network failure must keep user logged in
        API.defaults.adapter = async (config) => {
            throw new AxiosError("connect ECONNREFUSED", "ERR_NETWORK", config);
        };
        await appStore.dispatch(getDepartment());
        assert.equal(appStore.getState().auth.user?._id, "u2");

        // Clean up appStore back to expired/unauthenticated state
        appStore.dispatch(expireSession());
    });

    it("14. Session-expired message survives redirect and Login mount, then clears on user action/new login", async () => {
        appStore.dispatch(
            authLogin.fulfilled(
                { user: { _id: "u3", name: "User", role: "employee" } },
                "req-login-3",
                { email: "u@co.com", password: "pw" }
            )
        );

        API.defaults.adapter = async (config) => {
            throw new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, {}, {
                status: 401,
                statusText: "Unauthorized",
                headers: {},
                config,
                data: { success: false, message: "Unauthorized" },
            });
        };

        await appStore.dispatch(getDepartment());

        const expiredState = appStore.getState().auth;
        assert.equal(expiredState.user, null);
        assert.equal(expiredState.sessionExpired, true);
        assert.equal(expiredState.error, "Your session has expired. Please sign in again.");

        // Mounting PrivateRoutes redirects away from protected content and Login renders the session-expired notice
        const protectedHtml = renderToStaticMarkup(
            React.createElement(
                Provider,
                { store: appStore },
                React.createElement(
                    MemoryRouter,
                    { initialEntries: ["/employee-dashboard"] },
                    React.createElement(
                        Routes,
                        null,
                        React.createElement(Route, {
                            path: "/employee-dashboard",
                            element: React.createElement(
                                PrivateRoutes,
                                null,
                                React.createElement("div", null, "EMPLOYEE_HOME")
                            ),
                        })
                    )
                )
            )
        );
        assert.doesNotMatch(protectedHtml, /EMPLOYEE_HOME/);

        const loginHtml = renderToStaticMarkup(
            React.createElement(
                Provider,
                { store: appStore },
                React.createElement(
                    MemoryRouter,
                    { initialEntries: ["/login"] },
                    React.createElement(Login)
                )
            )
        );
        assert.match(loginHtml, /Your session has expired\. Please sign in again\./);

        // Editing credentials or starting a new login attempt clears sessionExpired and error
        appStore.dispatch(clearAuthError());
        assert.equal(appStore.getState().auth.error, null);
        assert.equal(appStore.getState().auth.sessionExpired, false);
    });
});
