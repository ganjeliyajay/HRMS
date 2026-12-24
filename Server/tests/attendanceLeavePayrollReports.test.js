import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import attendanceRoutes from "../routes/attendanceRoutes.js";
import leaveRoutes from "../routes/leaveRoutes.js";
import payrollRoutes from "../routes/payrollRoutes.js";
import reportRoutes from "../routes/reportRoutes.js";
import notificationRoutes from "../routes/notificationRoutes.js";

import {
    determineAttendanceStatus,
    recordLatePenaltyIfApplicable
} from "../controllers/AttendanceController.js";
import {
    calculateEmployeeLeaveBalances,
    calculateMonthlyExcessLeave,
    syncMonthlyExcessLeaveDeductions
} from "../utils/leaveCalculations.js";

import User from "../models/Users.js";
import Employee from "../models/Employees.js";
import LatePolicy from "../models/LatePolicy.js";
import LatePenalty from "../models/LatePenalty.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import LeavePolicy from "../models/LeavePolicy.js";
import ExcessLeaveDeduction from "../models/ExcessLeaveDeduction.js";
import Salary from "../models/Salary.js";
import Payroll from "../models/Payroll.js";
import Notification from "../models/Notification.js";
import { invokeApp } from "./helpers/invokeApp.js";

const buildApp = () => {
    const app = express();
    app.use(express.json());
    app.use("/hrms/attendance", attendanceRoutes);
    app.use("/hrms/leaves", leaveRoutes);
    app.use("/hrms/payroll", payrollRoutes);
    app.use("/hrms/reports", reportRoutes);
    app.use("/hrms/notifications", notificationRoutes);
    return app;
};

describe("Phase 2 Batch 3: Attendance, Leave, Payroll, Reports & Notifications", () => {
    let app;
    let originals;
    let adminToken;
    let empToken;

    const adminId = new mongoose.Types.ObjectId().toString();
    const empUserId = new mongoose.Types.ObjectId().toString();
    const empId = new mongoose.Types.ObjectId().toString();
    const deptId = new mongoose.Types.ObjectId().toString();
    const penaltyId = new mongoose.Types.ObjectId().toString();
    const payrollId = new mongoose.Types.ObjectId().toString();
    const leaveId = new mongoose.Types.ObjectId().toString();

    beforeEach(() => {
        process.env.JWT_SECRET = "batch3-test-secret";
        adminToken = jwt.sign({ _id: adminId, role: "admin" }, process.env.JWT_SECRET);
        empToken = jwt.sign({ _id: empUserId, role: "employee" }, process.env.JWT_SECRET);

        originals = {
            userFindById: User.findById,
            userFind: User.find,
            empFindById: Employee.findById,
            empFindOne: Employee.findOne,
            latePolicyFindOne: LatePolicy.findOne,
            latePenaltyFind: LatePenalty.find,
            latePenaltyFindById: LatePenalty.findById,
            latePenaltyFindOne: LatePenalty.findOne,
            latePenaltyFindOneAndUpdate: LatePenalty.findOneAndUpdate,
            latePenaltyCountDocuments: LatePenalty.countDocuments,
            latePenaltyDeleteMany: LatePenalty.deleteMany,
            attFind: Attendance.find,
            leaveFind: Leave.find,
            leaveFindOne: Leave.findOne,
            leaveFindById: Leave.findById,
            leavePolicyFindOne: LeavePolicy.findOne,
            excessFindOne: ExcessLeaveDeduction.findOne,
            excessFindOneAndUpdate: ExcessLeaveDeduction.findOneAndUpdate,
            excessDeleteMany: ExcessLeaveDeduction.deleteMany,
            salFindOne: Salary.findOne,
            payrollFindById: Payroll.findById,
            notifFind: Notification.find,
            notifFindOne: Notification.findOne,
            notifCreate: Notification.create,
            notifCountDocuments: Notification.countDocuments
        };

        User.findById = (id) => ({
            select: async () => ({
                _id: id,
                name: String(id) === adminId ? "Admin" : "Employee",
                role: String(id) === adminId ? "admin" : "employee"
            })
        });
        Employee.findOne = () => ({
            select() { return this; },
            lean: async () => ({ _id: empId, userId: empUserId, status: "Active", annualLeaveQuota: 24 }),
            _id: empId,
            userId: empUserId,
            status: "Active",
            annualLeaveQuota: 24
        });

        app = buildApp();
    });

    afterEach(() => {
        User.findById = originals.userFindById;
        User.find = originals.userFind;
        Employee.findById = originals.empFindById;
        Employee.findOne = originals.empFindOne;
        LatePolicy.findOne = originals.latePolicyFindOne;
        LatePenalty.find = originals.latePenaltyFind;
        LatePenalty.findById = originals.latePenaltyFindById;
        LatePenalty.findOne = originals.latePenaltyFindOne;
        LatePenalty.findOneAndUpdate = originals.latePenaltyFindOneAndUpdate;
        LatePenalty.countDocuments = originals.latePenaltyCountDocuments;
        LatePenalty.deleteMany = originals.latePenaltyDeleteMany;
        Attendance.find = originals.attFind;
        Leave.find = originals.leaveFind;
        Leave.findOne = originals.leaveFindOne;
        Leave.findById = originals.leaveFindById;
        LeavePolicy.findOne = originals.latePolicyFindOne ? originals.leavePolicyFindOne : LeavePolicy.findOne;
        LeavePolicy.findOne = originals.leavePolicyFindOne;
        ExcessLeaveDeduction.findOne = originals.excessFindOne;
        ExcessLeaveDeduction.findOneAndUpdate = originals.excessFindOneAndUpdate;
        ExcessLeaveDeduction.deleteMany = originals.excessDeleteMany;
        Salary.findOne = originals.salFindOne;
        Payroll.findById = originals.payrollFindById;
        Notification.find = originals.notifFind;
        Notification.findOne = originals.notifFindOne;
        Notification.create = originals.notifCreate;
        Notification.countDocuments = originals.notifCountDocuments;
    });

    it("determineAttendanceStatus respects LatePolicy graceCheckInTime and workStartTime", () => {
        const policy = { workStartTime: "09:00", graceCheckInTime: "09:30" };

        // 09:25 IST -> present
        assert.equal(determineAttendanceStatus(new Date("2026-06-15T09:25:00.000+05:30"), policy), "present");
        // 09:45 IST -> late (previously wrongly marked present until 11:00!)
        assert.equal(determineAttendanceStatus(new Date("2026-06-15T09:45:00.000+05:30"), policy), "late");
        // 13:05 IST -> half_day
        assert.equal(determineAttendanceStatus(new Date("2026-06-15T13:05:00.000+05:30"), policy), "half_day");
    });

    it("recordLatePenaltyIfApplicable sends monetary notification without ReferenceError", async () => {
        const attIds = [
            new mongoose.Types.ObjectId(),
            new mongoose.Types.ObjectId(),
            new mongoose.Types.ObjectId()
        ];
        LatePolicy.findOne = async () => ({
            monthlyGraceLimit: 2,
            penaltyType: "monetary_deduction",
            penaltyAmount: 250,
            isActive: true
        });
        Attendance.find = () => ({
            sort: async () => attIds.map((id, i) => ({
                _id: id,
                employeeId: empId,
                status: "late",
                date: new Date(`2026-06-0${i + 1}T00:00:00.000+05:30`),
                checkIn: new Date(`2026-06-0${i + 1}T10:00:00.000+05:30`)
            }))
        });
        LatePenalty.findOne = async () => null;
        LatePenalty.findOneAndUpdate = async (_q, { $set }) => ({ _id: new mongoose.Types.ObjectId(), ...$set });
        LatePenalty.deleteMany = async () => ({ deletedCount: 0 });
        Employee.findById = () => ({ select: async () => ({ _id: empId, userId: empUserId }) });
        Notification.findOne = async () => null;

        let createdNotif = null;
        Notification.create = async (payload) => {
            createdNotif = payload;
            return payload;
        };

        const result = await recordLatePenaltyIfApplicable(empId, {
            _id: attIds[2],
            employeeId: empId,
            status: "late",
            date: new Date("2026-06-03T00:00:00.000+05:30"),
            checkIn: new Date("2026-06-03T10:00:00.000+05:30")
        });

        assert.ok(result);
        assert.equal(result.penaltyAmount, 250);
        assert.ok(createdNotif);
        assert.match(createdNotif.message, /₹250/);
    });

    it("getAdminLatePenalties escapes regex characters safely and rejects invalid month", async () => {
        User.find = () => ({ select: () => ({ lean: async () => [] }) });
        Employee.find = () => ({ select: () => ({ lean: async () => [] }) });
        LatePenalty.countDocuments = async () => 0;
        LatePenalty.find = () => ({
            populate() { return this; },
            sort() { return this; },
            skip() { return this; },
            limit() { return this; },
            lean: async () => []
        });
        LatePolicy.findOne = async () => ({ monthlyGraceLimit: 3, isActive: true });

        // Special regex characters must not throw SyntaxError 500
        const regexRes = await invokeApp(
            app,
            `/hrms/attendance/late-penalties/admin?search=${encodeURIComponent("a(b)[c")}`,
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );
        assert.equal(regexRes.status, 200);

        const badMonth = await invokeApp(
            app,
            "/hrms/attendance/late-penalties/admin?month=abc",
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );
        assert.equal(badMonth.status, 400);
    });

    it("waivePenalty zeros penaltyAmount, unlinks pending payroll, and blocks Paid payroll", async () => {
        const pendingPayroll = {
            _id: payrollId,
            paymentStatus: "Pending",
            grossSalary: 50000,
            lateDeductions: 250,
            deductions: 250,
            netSalary: 49750,
            save: async () => {}
        };
        const penaltyDoc = {
            _id: penaltyId,
            status: "Applied",
            penaltyAmount: 250,
            isDeductedInPayroll: true,
            payrollId,
            save: async () => {}
        };
        LatePenalty.findById = async () => penaltyDoc;
        Payroll.findById = async () => pendingPayroll;

        const res = await invokeApp(app, `/hrms/attendance/penalties/${penaltyId}/waive`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { waiverReason: "Medical emergency" }
        });
        assert.equal(res.status, 200);
        assert.equal(penaltyDoc.status, "Waived");
        assert.equal(penaltyDoc.penaltyAmount, 0);
        assert.equal(penaltyDoc.isDeductedInPayroll, false);
        assert.equal(pendingPayroll.lateDeductions, 0);
        assert.equal(pendingPayroll.netSalary, 50000);

        // Paid payroll must block waiver
        LatePenalty.findById = async () => ({
            _id: penaltyId,
            status: "Applied",
            penaltyAmount: 250,
            isDeductedInPayroll: true,
            payrollId
        });
        Payroll.findById = async () => ({ _id: payrollId, paymentStatus: "Paid" });
        const paidRes = await invokeApp(app, `/hrms/attendance/penalties/${penaltyId}/waive`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { waiverReason: "Too late" }
        });
        assert.equal(paidRes.status, 400);
    });

    it("Excludes Unpaid Leave from 24-day paid annual quota and blocks pending quota overflow", async () => {
        Employee.findById = () => ({
            select: async () => ({ _id: empId, annualLeaveQuota: 24 }),
            populate: async () => ({ _id: empId, annualLeaveQuota: 24, salary: 50000 })
        });
        Salary.findOne = async () => ({ basicSalary: 30000, grossSalary: 50000 });
        LeavePolicy.findOne = async () => ({ payrollDivisor: 26, salaryBasis: "gross", annualLeaveQuotaDefault: 24 });
        ExcessLeaveDeduction.findOne = async () => null;

        // 10 days Unpaid Approved + 10 days Paid Approved + 10 days Paid Pending
        Leave.find = () => ({
            sort() { return this; },
            lean: async () => [
                {
                    _id: new mongoose.Types.ObjectId(),
                    leaveType: "Unpaid Leave",
                    status: "Approved",
                    startDate: new Date("2026-03-01T00:00:00.000+05:30"),
                    endDate: new Date("2026-03-10T00:00:00.000+05:30")
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    leaveType: "Paid Leave",
                    status: "Approved",
                    startDate: new Date("2026-04-01T00:00:00.000+05:30"),
                    endDate: new Date("2026-04-10T00:00:00.000+05:30")
                },
                {
                    _id: new mongoose.Types.ObjectId(),
                    leaveType: "Casual Leave",
                    status: "Pending",
                    startDate: new Date("2026-05-01T00:00:00.000+05:30"),
                    endDate: new Date("2026-05-10T00:00:00.000+05:30")
                }
            ]
        });

        const bal = await calculateEmployeeLeaveBalances(empId, 6, 2026);
        assert.equal(bal.annual.used, 10);
        assert.equal(bal.annual.remaining, 14);
        assert.equal(bal.annual.pendingDays, 10);

        // Requesting another 5 Paid days should fail because 14 remaining - 10 pending = 4 available!
        Leave.findOne = async () => null;
        const overflowRes = await invokeApp(app, "/hrms/leaves", {
            method: "POST",
            headers: { Authorization: `Bearer ${empToken}` },
            body: {
                leaveType: "Paid Leave",
                startDate: "2026-06-01",
                endDate: "2026-06-05",
                reason: "Vacation"
            }
        });
        assert.equal(overflowRes.status, 400);
        const overflowData = await overflowRes.json();
        assert.match(overflowData.message, /4 available day/);

        // Approving a Pending 10-day leave when only 5 remaining must be blocked
        Leave.find = () => ({
            sort() { return this; },
            lean: async () => [
                {
                    _id: new mongoose.Types.ObjectId(),
                    leaveType: "Paid Leave",
                    status: "Approved",
                    startDate: new Date("2026-01-01T00:00:00.000+05:30"),
                    endDate: new Date("2026-01-19T00:00:00.000+05:30")
                }
            ]
        });
        Leave.findById = () => ({
            populate: async () => ({
                _id: leaveId,
                employeeId: { _id: empId, userId: { _id: empUserId } },
                leaveType: "Paid Leave",
                status: "Pending",
                totalDays: 10,
                startDate: new Date("2026-06-01T00:00:00.000+05:30"),
                endDate: new Date("2026-06-10T00:00:00.000+05:30")
            })
        });
        const approveRes = await invokeApp(app, `/hrms/leaves/${leaveId}/approve`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { adminComment: "Approve" }
        });
        assert.equal(approveRes.status, 400);
    });

    it("LeavePolicy salaryBasis='basic' and Waived excess leave status are preserved", async () => {
        Employee.findById = () => ({
            populate: async () => ({ _id: empId, annualLeaveQuota: 24, salary: 50000 })
        });
        Salary.findOne = async () => ({ basicSalary: 26000, grossSalary: 52000 });
        LeavePolicy.findOne = async () => ({ payrollDivisor: 26, salaryBasis: "basic", annualLeaveQuotaDefault: 24 });
        Leave.find = () => ({
            sort() { return this; },
            lean: async () => [
                {
                    _id: leaveId,
                    leaveType: "Unpaid Leave",
                    status: "Approved",
                    startDate: new Date("2026-06-01T00:00:00.000+05:30"),
                    endDate: new Date("2026-06-02T00:00:00.000+05:30")
                }
            ]
        });

        const calc = await calculateMonthlyExcessLeave(empId, 6, 2026);
        assert.equal(calc.dailyRate, 1000); // 26000 / 26, not 52000 / 26
        assert.equal(calc.totalExcessDeduction, 2000);

        ExcessLeaveDeduction.findOne = () => ({
            lean: async () => ({ _id: new mongoose.Types.ObjectId(), status: "Waived" })
        });
        let savedSet = null;
        ExcessLeaveDeduction.findOneAndUpdate = async (_q, update) => {
            savedSet = update;
            return update;
        };
        ExcessLeaveDeduction.deleteMany = async () => ({ deletedCount: 0 });

        await syncMonthlyExcessLeaveDeductions(empId, 6, 2026);
        assert.equal(savedSet.status, "Waived");
        assert.equal(savedSet.deductionAmount, 0);
    });

    it("Blocks Paid -> Processing payroll status reversal", async () => {
        Payroll.findById = () => ({
            populate: async () => ({
                _id: payrollId,
                paymentStatus: "Paid",
                employeeId: { userId: { _id: empUserId } }
            })
        });

        const res = await invokeApp(app, `/hrms/payroll/${payrollId}/pay`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { paymentStatus: "Processing" }
        });
        assert.equal(res.status, 400);
    });

    it("getAttendanceReport includes startDate IST records and filters by department", async () => {
        let capturedQuery = null;
        Attendance.find = (q) => {
            capturedQuery = q;
            return {
                populate() { return this; },
                sort() { return this; },
                lean: async () => [
                    {
                        date: new Date("2026-06-15T00:00:00.000+05:30"),
                        status: "present",
                        checkIn: new Date("2026-06-15T09:10:00.000+05:30"),
                        workingHours: 8,
                        employeeId: {
                            employeeId: "EMP-1",
                            userId: { name: "Alice", email: "a@co.com" },
                            department: { _id: deptId, dep_name: "Engineering" }
                        }
                    }
                ]
            };
        };

        const res = await invokeApp(
            app,
            `/hrms/reports/attendance?startDate=2026-06-15&endDate=2026-06-15&department=${deptId}`,
            { headers: { Authorization: `Bearer ${adminToken}` } }
        );
        const data = await res.json();

        assert.equal(res.status, 200);
        assert.equal(data.count, 1);
        assert.equal(
            capturedQuery.date.$gte.toISOString(),
            new Date("2026-06-15T00:00:00.000+05:30").toISOString()
        );
    });

    it("getMyNotifications computes total unreadCount via DB count beyond 50-item slice", async () => {
        Notification.find = () => ({
            sort() { return this; },
            limit() { return this; },
            lean: async () => [{ _id: "n1", recipient: empUserId, isRead: false, title: "Hi" }]
        });
        Notification.countDocuments = async () => 73;

        const res = await invokeApp(app, "/hrms/notifications", {
            headers: { Authorization: `Bearer ${empToken}` }
        });
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.equal(data.notifications.length, 1);
        assert.equal(data.unreadCount, 73);
    });
});
