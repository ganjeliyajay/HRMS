import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import cookieParser from "cookie-parser";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import authRoutes, { accountLoginRateLimiter, loginRateLimiter } from "../routes/authRoutes.js";
import contactRoutes, { contactRateLimiter } from "../routes/contactRoutes.js";
import User from "../models/Users.js";
import Employee from "../models/Employees.js";
import ContactMessage from "../models/ContactMessage.js";
import { invokeApp } from "./helpers/invokeApp.js";
import { escapeRegex, parseStrictInt } from "../utils/validation.js";

const buildApp = () => {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use("/hrms/auth", authRoutes);
    app.use("/hrms/contact", contactRoutes);
    return app;
};

describe("Phase 2 Batch 1: Auth, Cookies, RBAC, Rate Limiting & Validation", () => {
    let app;
    let originals;
    let prevEnv;
    const adminId = new mongoose.Types.ObjectId().toString();
    const empUserId = new mongoose.Types.ObjectId().toString();

    beforeEach(() => {
        prevEnv = {
            NODE_ENV: process.env.NODE_ENV,
            JWT_SECRET: process.env.JWT_SECRET
        };
        process.env.JWT_SECRET = "batch1-test-secret";
        process.env.NODE_ENV = "test";
        loginRateLimiter.reset();
        accountLoginRateLimiter.reset();
        contactRateLimiter.reset();

        originals = {
            userFindOne: User.findOne,
            userFindById: User.findById,
            empFindOne: Employee.findOne,
            contactFind: ContactMessage.find
        };

        app = buildApp();
    });

    afterEach(() => {
        process.env.NODE_ENV = prevEnv.NODE_ENV;
        process.env.JWT_SECRET = prevEnv.JWT_SECRET;
        User.findOne = originals.userFindOne;
        User.findById = originals.userFindById;
        Employee.findOne = originals.empFindOne;
        ContactMessage.find = originals.contactFind;
    });

    it("Sets cross-origin SameSite=None Secure cookies in production and Lax in dev", async () => {
        const hash = await bcrypt.hash("Pass123!", 10);
        User.findOne = async () => ({
            _id: adminId,
            name: "Admin",
            email: "admin@co.com",
            password: hash,
            role: "admin",
            profileImage: "",
            image: { url: "", publicId: "" }
        });

        process.env.NODE_ENV = "production";
        const prodRes = await invokeApp(app, "/hrms/auth/login", {
            method: "POST",
            body: { email: "admin@co.com", password: "Pass123!" }
        });
        assert.equal(prodRes.status, 200);
        const prodCookie = String(prodRes.headers["set-cookie"]);
        assert.match(prodCookie, /HttpOnly/i);
        assert.match(prodCookie, /SameSite=None/i);
        assert.match(prodCookie, /Secure/i);

        process.env.NODE_ENV = "development";
        const devRes = await invokeApp(app, "/hrms/auth/login", {
            method: "POST",
            body: { email: "admin@co.com", password: "Pass123!" }
        });
        assert.equal(devRes.status, 200);
        const devCookie = String(devRes.headers["set-cookie"]);
        assert.match(devCookie, /SameSite=Lax/i);
        assert.doesNotMatch(devCookie, /; Secure/i);
    });

    it("Blocks Terminated/Inactive employees on login and isAuth, and prioritizes fresh Bearer over stale cookie", async () => {
        const hash = await bcrypt.hash("Pass123!", 10);
        User.findOne = async () => ({
            _id: empUserId,
            name: "Former Emp",
            email: "former@co.com",
            password: hash,
            role: "employee",
            profileImage: ""
        });
        Employee.findOne = () => ({
            select() { return this; },
            lean: async () => ({ status: "Terminated" })
        });

        const loginRes = await invokeApp(app, "/hrms/auth/login", {
            method: "POST",
            body: { email: "former@co.com", password: "Pass123!" }
        });
        assert.equal(loginRes.status, 403);

        // Fresh Bearer token for active employee overrides stale/invalid cookie
        const validToken = jwt.sign({ _id: empUserId, role: "employee" }, process.env.JWT_SECRET);
        User.findById = () => ({
            select: async () => ({
                _id: empUserId,
                name: "Active Emp",
                email: "active@co.com",
                role: "employee",
                profileImage: ""
            })
        });
        Employee.findOne = () => ({
            select() { return this; },
            lean: async () => ({ status: "Active" })
        });

        const verifyRes = await invokeApp(app, "/hrms/auth/verify", {
            headers: {
                Authorization: `Bearer ${validToken}`,
                Cookie: "token=stale.invalid.jwt"
            }
        });
        assert.equal(verifyRes.status, 200);

        // Terminated employee with valid JWT is rejected by isAuth with 403
        Employee.findOne = () => ({
            select() { return this; },
            lean: async () => ({ status: "Terminated" })
        });
        const terminatedVerify = await invokeApp(app, "/hrms/auth/verify", {
            headers: { Authorization: `Bearer ${validToken}` }
        });
        assert.equal(terminatedVerify.status, 403);
    });

    it("Returns 400 instead of 500 TypeError for non-string login payloads", async () => {
        const res = await invokeApp(app, "/hrms/auth/login", {
            method: "POST",
            body: { email: { $ne: "" }, password: 123 }
        });
        const data = await res.json();
        assert.equal(res.status, 400);
        assert.equal(data.success, false);
    });

    it("Blocks non-admin employees from reading contact messages (GET /hrms/contact)", async () => {
        const empToken = jwt.sign({ _id: empUserId, role: "employee" }, process.env.JWT_SECRET);
        const adminToken = jwt.sign({ _id: adminId, role: "admin" }, process.env.JWT_SECRET);

        User.findById = (id) => ({
            select: async () => ({
                _id: id,
                name: id === adminId ? "Admin" : "Emp",
                role: id === adminId ? "admin" : "employee"
            })
        });
        Employee.findOne = () => ({
            select() { return this; },
            lean: async () => ({ status: "Active" })
        });
        ContactMessage.find = () => ({
            sort() { return this; },
            limit: async () => [{ _id: "m1", subject: "Secret" }]
        });

        const empRes = await invokeApp(app, "/hrms/contact", {
            headers: { Authorization: `Bearer ${empToken}` }
        });
        assert.equal(empRes.status, 403);

        const adminRes = await invokeApp(app, "/hrms/contact", {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(adminRes.status, 200);
        const adminData = await adminRes.json();
        assert.equal(adminData.count, 1);
    });

    it("Rate-limits excessive login attempts when enabled", async () => {
        User.findOne = async () => null;
        let lastStatus = 0;
        for (let i = 0; i < 26; i++) {
            const res = await invokeApp(app, "/hrms/auth/login", {
                method: "POST",
                headers: { "x-enable-rate-limit-test": "true" },
                body: { email: "user@co.com", password: "wrong" }
            });
            lastStatus = res.status;
        }
        assert.equal(lastStatus, 429);
    });

    it("Validation helpers escape regex metacharacters and strictly parse integers", () => {
        assert.equal(escapeRegex("a(b)[c].*+?"), "a\\(b\\)\\[c\\]\\.\\*\\+\\?");
        assert.equal(parseStrictInt("12", { min: 1, max: 12 }), 12);
        assert.equal(parseStrictInt("12abc", { min: 1, max: 12 }), null);
        assert.equal(parseStrictInt("0", { min: 1, max: 12 }), null);
        assert.equal(parseStrictInt("NaN"), null);
    });
});
