import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcrypt";

import createAdmin from "../controllers/AdminSeeds.js";
import User from "../models/Users.js";

describe("Task 02A: AdminSeeds Security & Seeding Verification", () => {
    let originalEnv;
    let originals;
    let logs;

    beforeEach(() => {
        originalEnv = {
            NODE_ENV: process.env.NODE_ENV,
            ADMIN_EMAIL: process.env.ADMIN_EMAIL,
            ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
            ADMIN_NAME: process.env.ADMIN_NAME
        };

        originals = {
            findOne: User.findOne,
            create: User.create,
            log: console.log,
            warn: console.warn,
            error: console.error
        };

        logs = { log: [], warn: [], error: [] };
        console.log = (...args) => logs.log.push(args.join(" "));
        console.warn = (...args) => logs.warn.push(args.join(" "));
        console.error = (...args) => logs.error.push(args.join(" "));
    });

    afterEach(() => {
        for (const [key, val] of Object.entries(originalEnv)) {
            if (val === undefined) delete process.env[key];
            else process.env[key] = val;
        }
        User.findOne = originals.findOne;
        User.create = originals.create;
        console.log = originals.log;
        console.warn = originals.warn;
        console.error = originals.error;
    });

    it("1. Skips seeding safely with a clear warning when ADMIN_EMAIL is missing", async () => {
        process.env.NODE_ENV = "development";
        delete process.env.ADMIN_EMAIL;
        process.env.ADMIN_PASSWORD = "StrongSecretPassword!99";

        let dbTouched = false;
        User.findOne = async () => { dbTouched = true; return null; };
        User.create = async () => { dbTouched = true; return null; };

        await createAdmin();

        assert.equal(dbTouched, false);
        assert.equal(logs.warn.length, 1);
        assert.match(logs.warn[0], /ADMIN_EMAIL/);
        assert.equal(logs.warn[0].includes("StrongSecretPassword!99"), false);
    });

    it("2. Skips seeding safely with a clear warning when ADMIN_PASSWORD is missing or blank", async () => {
        process.env.NODE_ENV = "development";
        process.env.ADMIN_EMAIL = "owner@company.com";
        process.env.ADMIN_PASSWORD = "   ";

        let dbTouched = false;
        User.findOne = async () => { dbTouched = true; return null; };
        User.create = async () => { dbTouched = true; return null; };

        await createAdmin();

        assert.equal(dbTouched, false);
        assert.equal(logs.warn.length, 1);
        assert.match(logs.warn[0], /ADMIN_PASSWORD/);
    });

    it("3. Rejects known default email and password values in every environment", async () => {
        const badCombos = [
            { env: "development", email: "admin@gmail.com", password: "StrongSecretPassword!99" },
            { env: "production", email: "admin@gmail.com", password: "StrongSecretPassword!99" },
            { env: "development", email: "owner@company.com", password: "123456" },
            { env: "development", email: "owner@company.com", password: "admin@123" },
            { env: "production", email: "owner@company.com", password: "123456" },
            { env: "development", email: "ADMIN@GMAIL.COM", password: "StrongSecretPassword!99" }
        ];

        for (const combo of badCombos) {
            logs = { log: [], warn: [], error: [] };
            process.env.NODE_ENV = combo.env;
            process.env.ADMIN_EMAIL = combo.email;
            process.env.ADMIN_PASSWORD = combo.password;

            let dbTouched = false;
            User.findOne = async () => { dbTouched = true; return null; };
            User.create = async () => { dbTouched = true; return null; };

            await createAdmin();

            assert.equal(dbTouched, false, `Expected DB not touched for ${combo.env} ${combo.email}`);
            assert.equal(logs.error.length, 1);
            assert.match(logs.error[0], /default\/insecure/i);
            assert.equal(logs.error[0].includes(combo.password), false);
        }
    });

    it("4. Creates admin with normalized email and hashed password when valid credentials are configured", async () => {
        process.env.NODE_ENV = "development";
        process.env.ADMIN_EMAIL = "  Super.Admin@Company.COM ";
        process.env.ADMIN_PASSWORD = "UltraSecurePassword!2026";
        process.env.ADMIN_NAME = "Company Root Admin";

        let createdPayload = null;
        User.findOne = async (query) => {
            assert.equal(query.email, "super.admin@company.com");
            return null;
        };
        User.create = async (payload) => {
            createdPayload = payload;
            return payload;
        };

        await createAdmin();

        assert.ok(createdPayload);
        assert.equal(createdPayload.email, "super.admin@company.com");
        assert.equal(createdPayload.name, "Company Root Admin");
        assert.equal(createdPayload.role, "admin");
        assert.notEqual(createdPayload.password, "UltraSecurePassword!2026");
        assert.equal(await bcrypt.compare("UltraSecurePassword!2026", createdPayload.password), true);

        const allLogs = [...logs.log, ...logs.warn, ...logs.error].join("\n");
        assert.equal(allLogs.includes("UltraSecurePassword!2026"), false);
    });

    it("5. Verifies existing admin in development and synchronizes mismatched dev password", async () => {
        process.env.NODE_ENV = "development";
        process.env.ADMIN_EMAIL = "lead@company.com";
        process.env.ADMIN_PASSWORD = "NewDevPassword!2026";

        const oldHash = await bcrypt.hash("OldDevPassword!2025", 10);
        let saveCalled = false;
        const existingAdmin = {
            email: "lead@company.com",
            password: oldHash,
            role: "admin",
            save: async () => { saveCalled = true; }
        };

        let createCalled = false;
        User.findOne = async () => existingAdmin;
        User.create = async () => { createCalled = true; };

        await createAdmin();

        assert.equal(createCalled, false);
        assert.equal(saveCalled, true);
        assert.equal(await bcrypt.compare("NewDevPassword!2026", existingAdmin.password), true);
        const allLogs = [...logs.log, ...logs.warn, ...logs.error].join("\n");
        assert.equal(allLogs.includes("NewDevPassword!2026"), false);
    });

    it("6. Never resets existing production admin password during startup", async () => {
        process.env.NODE_ENV = "production";
        process.env.ADMIN_EMAIL = "prod.admin@company.com";
        process.env.ADMIN_PASSWORD = "DifferentEnvPassword!2026";

        const storedProdHash = await bcrypt.hash("OriginalProdSecret!999", 10);
        let saveCalled = false;
        const existingProdAdmin = {
            email: "prod.admin@company.com",
            password: storedProdHash,
            role: "admin",
            save: async () => { saveCalled = true; }
        };

        let createCalled = false;
        User.findOne = async () => existingProdAdmin;
        User.create = async () => { createCalled = true; };

        await createAdmin();

        assert.equal(createCalled, false);
        assert.equal(saveCalled, false);
        assert.equal(existingProdAdmin.password, storedProdHash);
        assert.equal(logs.log.length, 1);
        assert.match(logs.log[0], /verified/i);
        const allLogs = [...logs.log, ...logs.warn, ...logs.error].join("\n");
        assert.equal(allLogs.includes("DifferentEnvPassword!2026"), false);
    });

    it("7. Skips seeding and never modifies role or password when existing account has a non-admin role", async () => {
        for (const env of ["development", "production"]) {
            logs = { log: [], warn: [], error: [] };
            process.env.NODE_ENV = env;
            process.env.ADMIN_EMAIL = "employee@company.com";
            process.env.ADMIN_PASSWORD = "ConfiguredAdminSecret!2026";

            const storedEmployeeHash = await bcrypt.hash("EmployeeExistingSecret!123", 10);
            let saveCalled = false;
            const existingEmployee = {
                email: "employee@company.com",
                password: storedEmployeeHash,
                role: "employee",
                save: async () => { saveCalled = true; }
            };

            let createCalled = false;
            User.findOne = async () => existingEmployee;
            User.create = async () => { createCalled = true; };

            await createAdmin();

            assert.equal(createCalled, false, `create should not be called in ${env}`);
            assert.equal(saveCalled, false, `save should not be called in ${env}`);
            assert.equal(existingEmployee.role, "employee");
            assert.equal(existingEmployee.password, storedEmployeeHash);
            assert.equal(logs.error.length, 1);
            assert.match(logs.error[0], /non-admin role/i);
            const allLogs = [...logs.log, ...logs.warn, ...logs.error].join("\n");
            assert.equal(allLogs.includes("ConfiguredAdminSecret!2026"), false);
        }
    });
});
