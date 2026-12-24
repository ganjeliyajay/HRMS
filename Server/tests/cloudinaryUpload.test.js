import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { PassThrough } from "node:stream";
import { IncomingMessage } from "node:http";
import { EventEmitter } from "node:events";

import cloudinary, {
    CLOUDINARY_FOLDERS,
    getMissingCloudinaryVars,
    isCloudinaryConfigured,
    validateCloudinaryConfig
} from "../configs/cloudinary.js";
import employeesRoutes from "../routes/employeesRoutes.js";
import User from "../models/Users.js";
import Employee from "../models/Employees.js";
import Salary from "../models/Salary.js";
import Counter from "../models/Counter.js";
import Payroll from "../models/Payroll.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import LatePenalty from "../models/LatePenalty.js";
import Notification from "../models/Notification.js";
import Department from "../models/Department.js";
import ExcessLeaveDeduction from "../models/ExcessLeaveDeduction.js";

// Valid minimal image signatures for testing
const VALID_PNG_BYTES = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52
]);
const VALID_JPEG_BYTES = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46,
    0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48
]);

const createTestApp = () => {
    const app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(cookieParser());
    app.use("/hrms/employees", employeesRoutes);
    app.use((err, req, res, next) => {
        res.status(err.status || 500).json({
            success: false,
            message: err.message || "Internal server error"
        });
    });
    return app;
};

const invokeApp = async (app, urlPath, { method = "GET", headers = {}, body = null } = {}) => {
    const reqInit = { method, headers };
    if (body !== null && body !== undefined) {
        reqInit.body = body;
    }

    const webReq = new Request(`http://localhost${urlPath}`, reqInit);
    const rawBuffer = body ? Buffer.from(await webReq.arrayBuffer()) : Buffer.alloc(0);

    const socket = new EventEmitter();
    socket.remoteAddress = "127.0.0.1";
    socket.destroyed = false;

    const req = new IncomingMessage(socket);
    req.url = urlPath;
    req.originalUrl = urlPath;
    req.method = method;
    req.headers = Object.fromEntries(webReq.headers.entries());
    if (rawBuffer.length > 0 && !req.headers["content-length"]) {
        req.headers["content-length"] = String(rawBuffer.length);
    }

    process.nextTick(() => {
        if (rawBuffer.length > 0) {
            req.push(rawBuffer);
        }
        req.push(null);
        req.complete = true;
    });

    return new Promise((resolve, reject) => {
        const chunks = [];
        const resHeaders = {};
        const res = new EventEmitter();
        res.statusCode = 200;
        res.locals = {};
        res.setHeader = (k, v) => {
            resHeaders[k.toLowerCase()] = v;
        };
        res.getHeader = (k) => resHeaders[k.toLowerCase()];
        res.removeHeader = (k) => {
            delete resHeaders[k.toLowerCase()];
        };
        res.getHeaders = () => ({ ...resHeaders });
        res.writeHead = (status, hdrs = {}) => {
            res.statusCode = status;
            Object.entries(hdrs).forEach(([k, v]) => res.setHeader(k, v));
            return res;
        };
        res.write = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            return true;
        };
        res.end = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            res.finished = true;
            const text = Buffer.concat(chunks).toString("utf8");
            resolve({
                status: res.statusCode,
                headers: resHeaders,
                json: async () => JSON.parse(text),
                text: async () => text
            });
        };

        try {
            app(req, res);
        } catch (err) {
            reject(err);
        }
    });
};

describe("Cloudinary Image Upload & Lifecycle Migration Tests", () => {
    let app;
    let store;
    let originals;
    let cloudinaryCalls;

    const baseUrl = "/hrms/employees";

    const adminUserId = new mongoose.Types.ObjectId().toString();
    const empUserId = new mongoose.Types.ObjectId().toString();
    const empRecordId = new mongoose.Types.ObjectId().toString();
    const deptId = new mongoose.Types.ObjectId().toString();

    const makeToken = (id, role) =>
        jwt.sign({ _id: id, role }, process.env.JWT_SECRET, { expiresIn: "1h" });

    beforeEach(async () => {
        process.env.JWT_SECRET = "test-jwt-secret-key";
        process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
        process.env.CLOUDINARY_API_KEY = "test-api-key";
        process.env.CLOUDINARY_API_SECRET = "test-api-secret";

        store = {
            users: [
                {
                    _id: adminUserId,
                    name: "Admin User",
                    email: "admin@test.com",
                    role: "admin",
                    profileImage: "",
                    image: { url: "", publicId: "" }
                },
                {
                    _id: empUserId,
                    name: "Legacy Employee",
                    email: "legacy@test.com",
                    role: "employee",
                    phone: "9999999999",
                    profileImage: "/uploads/legacy-avatar.jpg",
                    image: { url: "", publicId: "" }
                }
            ],
            employees: [
                {
                    _id: empRecordId,
                    userId: empUserId,
                    employeeId: "EMP-202600001",
                    designation: "Developer",
                    department: deptId,
                    salary: 50000,
                    status: "Active"
                }
            ],
            salaries: [],
            payrolls: []
        };

        cloudinaryCalls = {
            uploads: [],
            destroys: [],
            uploadShouldFail: false,
            destroyResult: "ok"
        };

        originals = {
            uploadStream: cloudinary.uploader.upload_stream,
            destroy: cloudinary.uploader.destroy,
            userFindOne: User.findOne,
            userFindById: User.findById,
            userCreate: User.create,
            userFindByIdAndUpdate: User.findByIdAndUpdate,
            userFindByIdAndDelete: User.findByIdAndDelete,
            userExists: User.exists,
            empFind: Employee.find,
            empFindOne: Employee.findOne,
            empFindById: Employee.findById,
            empCreate: Employee.create,
            empFindByIdAndUpdate: Employee.findByIdAndUpdate,
            empFindByIdAndDelete: Employee.findByIdAndDelete,
            salCreate: Salary.create,
            salUpdateMany: Salary.updateMany,
            salDeleteMany: Salary.deleteMany,
            counterFindByIdAndUpdate: Counter.findByIdAndUpdate,
            payrollExists: Payroll.exists,
            attDeleteMany: Attendance.deleteMany,
            leaveDeleteMany: Leave.deleteMany,
            penaltyDeleteMany: LatePenalty.deleteMany,
            notifDeleteMany: Notification.deleteMany,
            deptExists: Department.exists,
            excessDeleteMany: ExcessLeaveDeduction.deleteMany
        };

        // Stub Cloudinary uploader
        let uploadCounter = 0;
        cloudinary.uploader.upload_stream = (options, cb) => {
            const stream = new PassThrough();
            const chunks = [];
            stream.on("data", (c) => chunks.push(c));
            stream.on("end", () => {
                cloudinaryCalls.uploads.push({
                    options,
                    size: Buffer.concat(chunks).length
                });
                if (cloudinaryCalls.uploadShouldFail) {
                    return cb(new Error("Simulated Cloudinary upstream failure"));
                }
                uploadCounter++;
                const publicId = `${options.folder}/mock_${uploadCounter}`;
                return cb(null, {
                    secure_url: `https://res.cloudinary.com/test-cloud/image/upload/v1/${publicId}.png`,
                    public_id: publicId,
                    width: 400,
                    height: 400,
                    format: "png",
                    bytes: Buffer.concat(chunks).length
                });
            });
            return stream;
        };

        cloudinary.uploader.destroy = async (publicId, options) => {
            cloudinaryCalls.destroys.push({ publicId, options });
            return { result: cloudinaryCalls.destroyResult };
        };

        // Helper for chainable mongoose-like query objects
        const wrapDoc = (doc) => {
            if (!doc) return null;
            const populated = { ...doc };
            return {
                ...populated,
                select() { return this; },
                populate(field) {
                    if (field === "userId" && typeof populated.userId === "string") {
                        const u = store.users.find((x) => String(x._id) === String(populated.userId));
                        if (u) populated.userId = { ...u };
                    }
                    if (field === "department" && populated.department) {
                        populated.department = { _id: populated.department, dep_name: "Engineering" };
                    }
                    return this;
                },
                sort() { return this; },
                lean() { return Promise.resolve(populated); },
                then(resolve, reject) { return Promise.resolve(populated).then(resolve, reject); }
            };
        };

        User.findOne = (query) => {
            const found = store.users.find((u) => {
                if (query.email && query._id?.$ne) {
                    return u.email === query.email && String(u._id) !== String(query._id.$ne);
                }
                if (query.email) return u.email === query.email;
                return false;
            });
            return wrapDoc(found);
        };
        User.findById = (id) => wrapDoc(store.users.find((u) => String(u._id) === String(id)));
        User.create = async (data) => {
            const doc = {
                _id: new mongoose.Types.ObjectId().toString(),
                ...data
            };
            store.users.push(doc);
            return doc;
        };
        User.findByIdAndUpdate = (id, update) => {
            const idx = store.users.findIndex((u) => String(u._id) === String(id));
            if (idx === -1) return wrapDoc(null);
            store.users[idx] = { ...store.users[idx], ...update };
            return wrapDoc(store.users[idx]);
        };
        User.findByIdAndDelete = async (id) => {
            const idx = store.users.findIndex((u) => String(u._id) === String(id));
            if (idx === -1) return null;
            return store.users.splice(idx, 1)[0];
        };
        User.exists = async (query) => {
            return store.users.some((u) => {
                if (query._id?.$ne && String(u._id) === String(query._id.$ne)) return false;
                if (query["image.publicId"]) {
                    return u.image?.publicId === query["image.publicId"];
                }
                return false;
            });
        };

        let seqCounter = 10;
        Counter.findByIdAndUpdate = async () => ({ seq: ++seqCounter });

        Employee.find = () => {
            const list = store.employees.map((e) => {
                const u = store.users.find((x) => String(x._id) === String(e.userId));
                return {
                    ...e,
                    userId: u ? { ...u } : null,
                    department: { _id: e.department, dep_name: "Engineering" }
                };
            });
            return {
                select() { return this; },
                populate() { return this; },
                sort() { return this; },
                lean: async () => list
            };
        };
        Employee.findOne = (query) => {
            const found = store.employees.find((e) => {
                if (query.employeeId && query._id?.$ne) {
                    return e.employeeId === query.employeeId && String(e._id) !== String(query._id.$ne);
                }
                if (query.employeeId) return e.employeeId === query.employeeId;
                if (query.userId) return String(e.userId) === String(query.userId);
                return false;
            });
            return wrapDoc(found);
        };
        Employee.findById = (id) => wrapDoc(store.employees.find((e) => String(e._id) === String(id)));
        Employee.create = async (data) => {
            const doc = {
                _id: new mongoose.Types.ObjectId().toString(),
                ...data
            };
            store.employees.push(doc);
            return doc;
        };
        Employee.findByIdAndUpdate = (id, update) => {
            const idx = store.employees.findIndex((e) => String(e._id) === String(id));
            if (idx === -1) return wrapDoc(null);
            store.employees[idx] = { ...store.employees[idx], ...update };
            return wrapDoc(store.employees[idx]);
        };
        Employee.findByIdAndDelete = async (id) => {
            const idx = store.employees.findIndex((e) => String(e._id) === String(id));
            if (idx === -1) return null;
            return store.employees.splice(idx, 1)[0];
        };

        Salary.create = async (data) => {
            const doc = { _id: new mongoose.Types.ObjectId().toString(), ...data };
            store.salaries.push(doc);
            return doc;
        };
        Salary.updateMany = async () => ({ modifiedCount: 1 });
        Salary.deleteMany = async () => ({ deletedCount: 1 });
        Payroll.exists = async (query) => store.payrolls.some((p) => String(p.employeeId) === String(query.employeeId));
        Attendance.deleteMany = async () => ({ deletedCount: 0 });
        Leave.deleteMany = async () => ({ deletedCount: 0 });
        LatePenalty.deleteMany = async () => ({ deletedCount: 0 });
        Notification.deleteMany = async () => ({ deletedCount: 0 });
        Department.exists = async ({ _id }) => String(_id) === String(deptId);
        ExcessLeaveDeduction.deleteMany = async () => ({ deletedCount: 0 });

        app = createTestApp();
    });

    afterEach(async () => {
        Object.assign(cloudinary.uploader, {
            upload_stream: originals.uploadStream,
            destroy: originals.destroy
        });
        User.findOne = originals.userFindOne;
        User.findById = originals.userFindById;
        User.create = originals.userCreate;
        User.findByIdAndUpdate = originals.userFindByIdAndUpdate;
        User.findByIdAndDelete = originals.userFindByIdAndDelete;
        User.exists = originals.userExists;
        Employee.find = originals.empFind;
        Employee.findOne = originals.empFindOne;
        Employee.findById = originals.empFindById;
        Employee.create = originals.empCreate;
        Employee.findByIdAndUpdate = originals.empFindByIdAndUpdate;
        Employee.findByIdAndDelete = originals.empFindByIdAndDelete;
        Salary.create = originals.salCreate;
        Salary.updateMany = originals.salUpdateMany;
        Salary.deleteMany = originals.salDeleteMany;
        Counter.findByIdAndUpdate = originals.counterFindByIdAndUpdate;
        Payroll.exists = originals.payrollExists;
        Attendance.deleteMany = originals.attDeleteMany;
        Leave.deleteMany = originals.leaveDeleteMany;
        LatePenalty.deleteMany = originals.penaltyDeleteMany;
        Notification.deleteMany = originals.notifDeleteMany;
        Department.exists = originals.deptExists;
        ExcessLeaveDeduction.deleteMany = originals.excessDeleteMany;
    });

    it("1 & 2. Uploads new employee profile image to Cloudinary, stores URL + publicId, avoids disk storage, and retrieves it", async () => {
        const token = makeToken(adminUserId, "admin");
        const form = new FormData();
        form.append("name", "Jane Doe");
        form.append("email", "jane@test.com");
        form.append("password", "secret123");
        form.append("department", deptId);
        form.append("designation", "Engineer");
        form.append("salary", "60000");
        form.append("profileImage", new Blob([VALID_PNG_BYTES], { type: "image/png" }), "avatar.png");

        const res = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });
        const data = await res.json();

        assert.equal(res.status, 201, JSON.stringify(data));
        assert.equal(data.success, true);
        assert.equal(cloudinaryCalls.uploads.length, 1);
        assert.equal(cloudinaryCalls.uploads[0].options.folder, CLOUDINARY_FOLDERS.EMPLOYEES);

        const createdUser = store.users.find((u) => u.email === "jane@test.com");
        assert.ok(createdUser.profileImage.startsWith("https://res.cloudinary.com/"));
        assert.equal(createdUser.image.url, createdUser.profileImage);
        assert.ok(createdUser.image.publicId.startsWith("hrms/employees/"));
        assert.equal(fs.existsSync(path.resolve("public/uploads")), false);

        // Verify GET returns the persistent Cloudinary URL
        const getRes = await invokeApp(app, `${baseUrl}/${data.employee._id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const getData = await getRes.json();
        assert.equal(getRes.status, 200);
        assert.equal(getData.employee.userId.profileImage, createdUser.profileImage);
        assert.equal(getData.employee.userId.image.publicId, createdUser.image.publicId);
    });

    it("4. Updates employee image and deletes previous Cloudinary asset only after DB update succeeds", async () => {
        const token = makeToken(adminUserId, "admin");
        // Seed existing Cloudinary image on employee user
        const empUser = store.users.find((u) => u._id === empUserId);
        empUser.profileImage = "https://res.cloudinary.com/test-cloud/image/upload/v1/hrms/employees/old_pic.png";
        empUser.image = {
            url: empUser.profileImage,
            publicId: "hrms/employees/old_pic"
        };

        const form = new FormData();
        form.append("name", "Updated Legacy Employee");
        form.append("profileImage", new Blob([VALID_JPEG_BYTES], { type: "image/jpeg" }), "new.jpg");

        const res = await invokeApp(app, `${baseUrl}/${empRecordId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });
        const data = await res.json();

        assert.equal(res.status, 200);
        assert.equal(data.success, true);
        assert.notEqual(data.employee.userId.profileImage, "https://res.cloudinary.com/test-cloud/image/upload/v1/hrms/employees/old_pic.png");
        assert.equal(cloudinaryCalls.destroys.length, 1);
        assert.equal(cloudinaryCalls.destroys[0].publicId, "hrms/employees/old_pic");
    });

    it("5. Deletes employee and cleans up Cloudinary image while guarding shared publicIds and missing assets", async () => {
        const token = makeToken(adminUserId, "admin");
        const empUser = store.users.find((u) => u._id === empUserId);
        empUser.image = {
            url: "https://res.cloudinary.com/test-cloud/image/upload/v1/hrms/employees/to_delete.png",
            publicId: "hrms/employees/to_delete"
        };

        // Simulate missing/already-deleted asset on Cloudinary -> must still succeed
        cloudinaryCalls.destroyResult = "not found";

        const res = await invokeApp(app, `${baseUrl}/${empRecordId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();

        assert.equal(res.status, 200);
        assert.equal(data.success, true);
        assert.equal(cloudinaryCalls.destroys.length, 1);
        assert.equal(cloudinaryCalls.destroys[0].publicId, "hrms/employees/to_delete");
    });

    it("5b. Never deletes Cloudinary image if another user shares the same publicId", async () => {
        const token = makeToken(adminUserId, "admin");
        const sharedId = "hrms/employees/shared_avatar";
        store.users[0].image = { url: "https://res.cloudinary.com/x.png", publicId: sharedId };
        store.users[1].image = { url: "https://res.cloudinary.com/x.png", publicId: sharedId };

        const res = await invokeApp(app, `${baseUrl}/${empRecordId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(res.status, 200);
        assert.equal(cloudinaryCalls.destroys.length, 0);
    });

    it("6. Rejects invalid file types and spoofed image signatures with 400", async () => {
        const token = makeToken(adminUserId, "admin");

        // Invalid extension + mime
        const form1 = new FormData();
        form1.append("name", "Bad File");
        form1.append("email", "bad1@test.com");
        form1.append("password", "secret123");
        form1.append("department", deptId);
        form1.append("designation", "Engineer");
        form1.append("salary", "50000");
        form1.append("profileImage", new Blob([Buffer.from("plain text")], { type: "text/plain" }), "notes.txt");

        const res1 = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form1
        });
        const data1 = await res1.json();
        assert.equal(res1.status, 400);
        assert.equal(data1.success, false);
        assert.equal(cloudinaryCalls.uploads.length, 0);

        // Spoofed .png containing plain text
        const form2 = new FormData();
        form2.append("name", "Spoofed File");
        form2.append("email", "bad2@test.com");
        form2.append("password", "secret123");
        form2.append("department", deptId);
        form2.append("designation", "Engineer");
        form2.append("salary", "50000");
        form2.append("profileImage", new Blob([Buffer.from("not-really-a-png-file")], { type: "image/png" }), "fake.png");

        const res2 = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form2
        });
        const data2 = await res2.json();
        assert.equal(res2.status, 400);
        assert.equal(data2.success, false);
        assert.equal(cloudinaryCalls.uploads.length, 0);
    });

    it("7. Rejects files larger than 5MB limit with 400", async () => {
        const token = makeToken(adminUserId, "admin");
        const oversized = Buffer.concat([VALID_PNG_BYTES, Buffer.alloc(5 * 1024 * 1024 + 64)]);
        const form = new FormData();
        form.append("name", "Big File");
        form.append("email", "big@test.com");
        form.append("password", "secret123");
        form.append("department", deptId);
        form.append("designation", "Engineer");
        form.append("salary", "50000");
        form.append("profileImage", new Blob([oversized], { type: "image/png" }), "huge.png");

        const res = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });
        const data = await res.json();

        assert.equal(res.status, 400);
        assert.equal(data.success, false);
        assert.match(data.message, /5MB/i);
        assert.equal(cloudinaryCalls.uploads.length, 0);
    });

    it("8. Handles Cloudinary upload failures and DB failure rollbacks without corrupting MongoDB", async () => {
        const token = makeToken(adminUserId, "admin");
        const initialUserCount = store.users.length;
        const initialEmpCount = store.employees.length;

        // Case A: Cloudinary upstream error
        cloudinaryCalls.uploadShouldFail = true;
        const formA = new FormData();
        formA.append("name", "Fail Cloud");
        formA.append("email", "failcloud@test.com");
        formA.append("password", "secret123");
        formA.append("department", deptId);
        formA.append("designation", "Engineer");
        formA.append("salary", "50000");
        formA.append("profileImage", new Blob([VALID_PNG_BYTES], { type: "image/png" }), "avatar.png");

        const resA = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formA
        });
        assert.equal(resA.status, 502);
        assert.equal(store.users.length, initialUserCount);
        assert.equal(store.employees.length, initialEmpCount);

        // Case B: Cloudinary succeeds, MongoDB fails -> newly uploaded image is rolled back
        cloudinaryCalls.uploadShouldFail = false;
        Employee.create = async () => {
            throw new Error("Simulated DB failure");
        };

        const formB = new FormData();
        formB.append("name", "Fail DB");
        formB.append("email", "faildb@test.com");
        formB.append("password", "secret123");
        formB.append("department", deptId);
        formB.append("designation", "Engineer");
        formB.append("salary", "50000");
        formB.append("profileImage", new Blob([VALID_PNG_BYTES], { type: "image/png" }), "avatar.png");

        const resB = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formB
        });
        assert.equal(resB.status, 500);
        assert.equal(store.users.length, initialUserCount);
        assert.equal(store.employees.length, initialEmpCount);
        assert.equal(cloudinaryCalls.destroys.length, 1);
    });

    it("9. Detects missing Cloudinary credentials clearly without modifying DB", async () => {
        delete process.env.CLOUDINARY_CLOUD_NAME;
        delete process.env.CLOUDINARY_API_KEY;
        delete process.env.CLOUDINARY_API_SECRET;

        assert.equal(isCloudinaryConfigured(), false);
        assert.deepEqual(getMissingCloudinaryVars(), [
            "CLOUDINARY_CLOUD_NAME",
            "CLOUDINARY_API_KEY",
            "CLOUDINARY_API_SECRET"
        ]);
        assert.throws(() => validateCloudinaryConfig(), /Missing environment variable/);

        const token = makeToken(adminUserId, "admin");
        const initialUserCount = store.users.length;
        const form = new FormData();
        form.append("name", "No Config");
        form.append("email", "noconfig@test.com");
        form.append("password", "secret123");
        form.append("department", deptId);
        form.append("designation", "Engineer");
        form.append("salary", "50000");
        form.append("profileImage", new Blob([VALID_PNG_BYTES], { type: "image/png" }), "avatar.png");

        const res = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });
        const data = await res.json();

        assert.equal(res.status, 500);
        assert.equal(data.success, false);
        assert.match(data.message, /CLOUDINARY_CLOUD_NAME/);
        assert.equal(store.users.length, initialUserCount);
    });

    it("10. Preserves backward compatibility for legacy local paths and allows safe migration", async () => {
        const adminToken = makeToken(adminUserId, "admin");
        const listRes = await invokeApp(app, `${baseUrl}/`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        const listData = await listRes.json();

        assert.equal(listRes.status, 200);
        const legacyEmp = listData.employees.find((e) => String(e._id) === empRecordId);
        assert.equal(legacyEmp.userId.profileImage, "/uploads/legacy-avatar.jpg");

        // Updating legacy record without a new file preserves existing profileImage without crashing
        const updateForm = new FormData();
        updateForm.append("name", "Legacy Still Works");
        const putRes = await invokeApp(app, `${baseUrl}/${empRecordId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: updateForm
        });
        const putData = await putRes.json();
        assert.equal(putRes.status, 200, JSON.stringify(putData));
        assert.equal(putData.employee.userId.profileImage, "/uploads/legacy-avatar.jpg");
        assert.equal(cloudinaryCalls.destroys.length, 0);
    });

    it("11. Enforces Admin vs Employee RBAC permissions on image upload routes", async () => {
        const employeeToken = makeToken(empUserId, "employee");

        // Unauthenticated -> 401
        const unauthRes = await invokeApp(app, `${baseUrl}/profile/me`, { method: "PUT" });
        assert.equal(unauthRes.status, 401);

        // Employee cannot add or delete employees -> 403
        const addRes = await invokeApp(app, `${baseUrl}/add`, {
            method: "POST",
            headers: { Authorization: `Bearer ${employeeToken}` },
            body: new FormData()
        });
        assert.equal(addRes.status, 403);

        const adminUpdateRes = await invokeApp(app, `${baseUrl}/${empRecordId}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${employeeToken}` },
            body: new FormData()
        });
        assert.equal(adminUpdateRes.status, 403);

        // Employee CAN update own profile image -> uploads to hrms/profiles
        const selfForm = new FormData();
        selfForm.append("name", "Self Updated");
        selfForm.append("profileImage", new Blob([VALID_PNG_BYTES], { type: "image/png" }), "me.png");

        const selfRes = await invokeApp(app, `${baseUrl}/profile/me`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${employeeToken}` },
            body: selfForm
        });
        const selfData = await selfRes.json();

        assert.equal(selfRes.status, 200);
        assert.equal(selfData.success, true);
        assert.equal(cloudinaryCalls.uploads.length, 1);
        assert.equal(cloudinaryCalls.uploads[0].options.folder, CLOUDINARY_FOLDERS.PROFILES);
        assert.ok(selfData.user.profileImage.startsWith("https://res.cloudinary.com/"));
        assert.ok(selfData.user.image.publicId.startsWith("hrms/profiles/"));
    });
});
