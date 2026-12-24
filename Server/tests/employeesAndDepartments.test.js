import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import employeesRoutes from "../routes/employeesRoutes.js";
import departmentRoutes from "../routes/departmentRoutes.js";
import User from "../models/Users.js";
import Employee from "../models/Employees.js";
import Department from "../models/Department.js";
import { invokeApp } from "./helpers/invokeApp.js";

const buildApp = () => {
    const app = express();
    app.use(express.json());
    app.use("/hrms/employees", employeesRoutes);
    app.use("/hrms/department", departmentRoutes);
    return app;
};

describe("Phase 2 Batch 2: Employees & Departments Integrity", () => {
    let app;
    let originals;
    let adminToken;
    const adminId = new mongoose.Types.ObjectId().toString();
    const deptId = new mongoose.Types.ObjectId().toString();
    const empId = new mongoose.Types.ObjectId().toString();
    const userId = new mongoose.Types.ObjectId().toString();

    beforeEach(() => {
        process.env.JWT_SECRET = "batch2-test-secret";
        adminToken = jwt.sign({ _id: adminId, role: "admin" }, process.env.JWT_SECRET);

        originals = {
            userFindById: User.findById,
            userFindOne: User.findOne,
            userFindByIdAndUpdate: User.findByIdAndUpdate,
            empFindById: Employee.findById,
            empFindOne: Employee.findOne,
            empExists: Employee.exists,
            deptExists: Department.exists,
            deptFindOne: Department.findOne
        };

        User.findById = (id) => ({
            select: async () => (String(id) === adminId
                ? { _id: adminId, name: "Admin", role: "admin" }
                : { _id: userId, image: { publicId: "" } }),
            lean: async () => ({ _id: userId, image: { publicId: "" } })
        });
        Department.exists = async ({ _id }) => String(_id) === deptId;

        app = buildApp();
    });

    afterEach(() => {
        User.findById = originals.userFindById;
        User.findOne = originals.userFindOne;
        User.findByIdAndUpdate = originals.userFindByIdAndUpdate;
        Employee.findById = originals.empFindById;
        Employee.findOne = originals.empFindOne;
        Employee.exists = originals.empExists;
        Department.exists = originals.deptExists;
        Department.findOne = originals.deptFindOne;
    });

    it("Rejects non-numeric/negative salary and nonexistent department in addEmployees", async () => {
        const badSalary = await invokeApp(app, "/hrms/employees/add", {
            method: "POST",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: {
                name: "Test",
                email: "t@co.com",
                password: "password123",
                department: deptId,
                designation: "Dev",
                salary: "abc"
            }
        });
        assert.equal(badSalary.status, 400);

        const missingDeptId = new mongoose.Types.ObjectId().toString();
        const badDept = await invokeApp(app, "/hrms/employees/add", {
            method: "POST",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: {
                name: "Test",
                email: "t@co.com",
                password: "password123",
                department: missingDeptId,
                designation: "Dev",
                salary: 50000
            }
        });
        assert.equal(badDept.status, 404);
    });

    it("Prevents partial User mutation when updateEmployee receives invalid salary or department", async () => {
        let userUpdated = false;
        Employee.findById = async () => ({ _id: empId, userId, employeeId: "EMP-1", salary: 40000 });
        User.findOne = async () => null;
        User.findByIdAndUpdate = async () => {
            userUpdated = true;
            return {};
        };

        const badSalaryPut = await invokeApp(app, `/hrms/employees/${empId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { name: "Changed Name", salary: -500 }
        });
        assert.equal(badSalaryPut.status, 400);
        assert.equal(userUpdated, false);

        const badDeptPut = await invokeApp(app, `/hrms/employees/${empId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { name: "Changed Name", department: "not-an-object-id" }
        });
        assert.equal(badDeptPut.status, 400);
        assert.equal(userUpdated, false);
    });

    it("Returns 400 instead of 500 CastError when getEmployees filters with invalid department ID", async () => {
        const res = await invokeApp(app, "/hrms/employees?department=Engineering", {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(res.status, 400);
    });

    it("Blocks case-insensitive duplicate department names", async () => {
        let capturedQuery = null;
        Department.findOne = async (query) => {
            capturedQuery = query;
            return { _id: deptId, dep_name: "Engineering" };
        };

        const res = await invokeApp(app, "/hrms/department/add", {
            method: "POST",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { dep_name: "engineering" }
        });
        assert.equal(res.status, 400);
        assert.ok(capturedQuery.dep_name.$regex instanceof RegExp);
        assert.equal(capturedQuery.dep_name.$regex.test("ENGINEERING"), true);
    });
});
