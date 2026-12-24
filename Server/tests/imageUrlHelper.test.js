import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    getLegacyUploadsBaseUrl,
    getNameInitial,
    MAX_IMAGE_SIZE_BYTES,
    resolveProfileImageUrl,
    validateImageFile
} from "../../Client/src/utils/imageUrl.js";

describe("Frontend imageUrl utility", () => {
    it("resolves Cloudinary HTTPS URLs without modification in dev and production", () => {
        const url = "https://res.cloudinary.com/demo/image/upload/v1/hrms/employees/abc.webp";
        assert.equal(resolveProfileImageUrl(url), url);
        assert.equal(resolveProfileImageUrl(url, { PROD: true, VITE_API_IMAGE: "http://localhost:4040/uploads" }), url);
        assert.equal(resolveProfileImageUrl({ url, publicId: "hrms/employees/abc" }), url);
    });

    it("resolves legacy local filenames and /uploads paths cleanly without double slashes", () => {
        assert.equal(resolveProfileImageUrl("/uploads/old.jpg"), "/uploads/old.jpg");
        assert.equal(resolveProfileImageUrl("uploads/old.jpg"), "/uploads/old.jpg");
        assert.equal(resolveProfileImageUrl("1783527331895.png"), "/uploads/1783527331895.png");
        assert.equal(resolveProfileImageUrl(""), null);
        assert.equal(resolveProfileImageUrl(null), null);
    });

    it("preserves localhost in development and never uses localhost or 127.0.0.1 in production", () => {
        // Development preserves configured localhost upload base
        assert.equal(
            resolveProfileImageUrl("old.jpg", {
                PROD: false,
                MODE: "development",
                VITE_API_IMAGE: "http://localhost:4040/uploads/"
            }),
            "http://localhost:4040/uploads/old.jpg"
        );
        assert.equal(
            resolveProfileImageUrl("old.jpg", {
                PROD: false,
                MODE: "development",
                VITE_API: "http://localhost:4040/hrms"
            }),
            "http://localhost:4040/uploads/old.jpg"
        );

        // Production rejects localhost / 127.0.0.1 and falls back to relative /uploads (Vercel rewrite)
        assert.equal(
            getLegacyUploadsBaseUrl({
                PROD: true,
                MODE: "production",
                VITE_API_IMAGE: "http://localhost:4040/uploads"
            }),
            "/uploads"
        );
        assert.equal(
            resolveProfileImageUrl("old.jpg", {
                PROD: true,
                MODE: "production",
                VITE_API_IMAGE: "http://127.0.0.1:4040/uploads"
            }),
            "/uploads/old.jpg"
        );
        assert.equal(
            resolveProfileImageUrl("/uploads/old.jpg", {
                PROD: true,
                MODE: "production",
                VITE_API: "http://localhost:4040/hrms"
            }),
            "/uploads/old.jpg"
        );

        // Valid external upload CDN URL in production is preserved
        assert.equal(
            resolveProfileImageUrl("old.jpg", {
                PROD: true,
                MODE: "production",
                VITE_API_IMAGE: "https://cdn.example.com/uploads/"
            }),
            "https://cdn.example.com/uploads/old.jpg"
        );
    });

    it("validates allowed image MIME types, extensions, and 5MB size limit", () => {
        assert.equal(
            validateImageFile({ name: "photo.jpg", type: "image/jpeg", size: 1024 }).valid,
            true
        );
        assert.equal(
            validateImageFile({ name: "photo.webp", type: "image/webp", size: 1024 }).valid,
            true
        );
        assert.equal(
            validateImageFile({ name: "doc.pdf", type: "application/pdf", size: 1024 }).valid,
            false
        );
        assert.equal(
            validateImageFile({
                name: "huge.png",
                type: "image/png",
                size: MAX_IMAGE_SIZE_BYTES + 1
            }).valid,
            false
        );
    });

    it("extracts uppercase initials with fallback", () => {
        assert.equal(getNameInitial(" alice "), "A");
        assert.equal(getNameInitial("", "U"), "U");
    });
});
