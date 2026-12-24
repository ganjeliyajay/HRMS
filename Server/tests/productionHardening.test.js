import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApp, normalizeOrigin, resolveAllowedOrigins } from "../index.js";
import { accountLoginRateLimiter, loginRateLimiter } from "../routes/authRoutes.js";
import User from "../models/Users.js";
import { invokeApp } from "./helpers/invokeApp.js";

describe("Phase 4.1 & 4.3: Production Hardening (trust proxy, CORS, spoofed XFF, account limiter)", () => {
    let origUserFindOne;

    beforeEach(() => {
        loginRateLimiter.reset();
        accountLoginRateLimiter.reset();
        origUserFindOne = User.findOne;
    });

    afterEach(() => {
        loginRateLimiter.reset();
        accountLoginRateLimiter.reset();
        User.findOne = origUserFindOne;
    });

    it("1. Configures Express trust proxy = 1 and normalizes CLIENT_URL trailing slashes", () => {
        const app = createApp({
            nodeEnv: "production",
            clientUrl: "https://gj-hrms-system.vercel.app/, https://preview.vercel.app///"
        });

        assert.equal(app.get("trust proxy"), 1);
        assert.equal(normalizeOrigin(" https://gj-hrms-system.vercel.app/ "), "https://gj-hrms-system.vercel.app");

        const prodOrigins = resolveAllowedOrigins({
            nodeEnv: "production",
            clientUrl: "https://gj-hrms-system.vercel.app/"
        });
        assert.deepEqual(prodOrigins, ["https://gj-hrms-system.vercel.app"]);

        const devOrigins = resolveAllowedOrigins({
            nodeEnv: "development",
            clientUrl: "http://localhost:5173/"
        });
        assert.ok(devOrigins.includes("http://localhost:5173"));
        assert.ok(devOrigins.includes("http://127.0.0.1:5173"));
    });

    it("2. Allows normalized production origin and rejects disallowed origin with HTTP 403 (never 500)", async () => {
        const prodApp = createApp({
            nodeEnv: "production",
            clientUrl: "https://gj-hrms-system.vercel.app/"
        });

        const okPreflight = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "OPTIONS",
            headers: {
                origin: "https://gj-hrms-system.vercel.app",
                "access-control-request-method": "POST"
            }
        });
        assert.equal(okPreflight.status, 204);
        assert.equal(okPreflight.headers["access-control-allow-origin"], "https://gj-hrms-system.vercel.app");
        assert.equal(okPreflight.headers["access-control-allow-credentials"], "true");

        const blockedRes = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "OPTIONS",
            headers: {
                origin: "https://evil.example.com",
                "access-control-request-method": "POST"
            }
        });
        assert.equal(blockedRes.status, 403);
        const blockedBody = await blockedRes.json();
        assert.equal(blockedBody.success, false);
        assert.match(blockedBody.message, /CORS policy violation/i);
    });

    it("3. Separates IP rate-limit buckets by client X-Forwarded-For IP when trust proxy = 1", async () => {
        User.findOne = async () => null;
        const prodApp = createApp({
            nodeEnv: "production",
            clientUrl: "https://gj-hrms-system.vercel.app"
        });

        for (let i = 0; i < 25; i++) {
            const res = await invokeApp(prodApp, "/hrms/auth/login", {
                method: "POST",
                headers: {
                    "x-enable-rate-limit-test": "true",
                    "x-forwarded-for": "198.51.100.10"
                },
                body: { email: `user${i}@co.com`, password: "secret" }
            });
            assert.equal(res.status, 401);
        }

        const limitedFirstIp = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "POST",
            headers: {
                "x-enable-rate-limit-test": "true",
                "x-forwarded-for": "198.51.100.10"
            },
            body: { email: "user99@co.com", password: "secret" }
        });
        assert.equal(limitedFirstIp.status, 429);

        const differentClientIp = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "POST",
            headers: {
                "x-enable-rate-limit-test": "true",
                "x-forwarded-for": "198.51.100.20"
            },
            body: { email: "user100@co.com", password: "secret" }
        });
        assert.equal(differentClientIp.status, 401);
    });

    it("4. Ignores attacker-spoofed leftmost X-Forwarded-For entries behind 1 trusted proxy hop", async () => {
        User.findOne = async () => null;
        const prodApp = createApp({
            nodeEnv: "production",
            clientUrl: "https://gj-hrms-system.vercel.app"
        });

        // Attacker injects varying spoofed leftmost IPs, while the single proxy hop sees 198.51.100.50
        for (let i = 0; i < 25; i++) {
            const res = await invokeApp(prodApp, "/hrms/auth/login", {
                method: "POST",
                headers: {
                    "x-enable-rate-limit-test": "true",
                    "x-forwarded-for": `203.0.113.${i + 1}, 198.51.100.50`
                },
                body: { email: `probe${i}@co.com`, password: "secret" }
            });
            assert.equal(res.status, 401);
        }

        const blockedSpoof = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "POST",
            headers: {
                "x-enable-rate-limit-test": "true",
                "x-forwarded-for": "203.0.113.250, 198.51.100.50"
            },
            body: { email: "probe99@co.com", password: "secret" }
        });
        assert.equal(blockedSpoof.status, 429);
    });

    it("5. Normalized account rate limiter blocks brute force across IPs without locking other accounts behind a shared proxy IP", async () => {
        User.findOne = async () => null;
        const prodApp = createApp({
            nodeEnv: "production",
            clientUrl: "https://gj-hrms-system.vercel.app"
        });

        // 10 attempts targeting the same account (with varying case/whitespace) from 10 distinct IPs
        for (let i = 0; i < 10; i++) {
            const variant = i % 2 === 0 ? "  Victim@Co.com " : "victim@co.com";
            const res = await invokeApp(prodApp, "/hrms/auth/login", {
                method: "POST",
                headers: {
                    "x-enable-rate-limit-test": "true",
                    "x-forwarded-for": `192.0.2.${i + 1}`
                },
                body: { email: variant, password: "wrong" }
            });
            assert.equal(res.status, 401);
        }

        // 11th attempt from a brand-new IP against victim@co.com is blocked
        const blockedVictim = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "POST",
            headers: {
                "x-enable-rate-limit-test": "true",
                "x-forwarded-for": "192.0.2.200"
            },
            body: { email: "VICTIM@co.com", password: "wrong" }
        });
        assert.equal(blockedVictim.status, 429);

        // Multiple legitimate users behind a shared proxy IP (192.0.2.200) are not blocked by victim's account limit
        const aliceBehindSharedProxy = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "POST",
            headers: {
                "x-enable-rate-limit-test": "true",
                "x-forwarded-for": "192.0.2.200"
            },
            body: { email: "alice@co.com", password: "wrong" }
        });
        assert.equal(aliceBehindSharedProxy.status, 401);

        const bobBehindSharedProxy = await invokeApp(prodApp, "/hrms/auth/login", {
            method: "POST",
            headers: {
                "x-enable-rate-limit-test": "true",
                "x-forwarded-for": "192.0.2.200"
            },
            body: { email: "bob@co.com", password: "wrong" }
        });
        assert.equal(bobBehindSharedProxy.status, 401);
    });
});
