import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { DB } from "../configs/db.js";
import User from "../models/Users.js";
import {
    CLOUDINARY_FOLDERS,
    uploadFileToCloudinary,
    validateCloudinaryConfig
} from "../configs/cloudinary.js";

const UPLOADS_DIR = path.resolve("public/uploads");
const isDryRun = process.argv.includes("--dry-run");

const extractLocalFilename = (profileImage) => {
    if (!profileImage || typeof profileImage !== "string") return null;
    const trimmed = profileImage.trim();
    if (!trimmed) return null;

    // Skip already-migrated remote URLs or inline data URIs
    if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
        return null;
    }

    // Handle "/uploads/filename.jpg", "uploads/filename.jpg", or "filename.jpg"
    const normalized = trimmed.replace(/^\/+/, "").replace(/^uploads\//i, "");
    if (!normalized) return null;

    return path.basename(normalized);
};

const runMigration = async () => {
    console.log(`[Image Migration] Starting${isDryRun ? " (DRY RUN)" : ""}...`);

    validateCloudinaryConfig();
    await DB();

    try {
        const users = await User.find({
            profileImage: { $exists: true, $ne: "" }
        }).select("_id name email role profileImage image");

        let scanned = 0;
        let alreadyRemote = 0;
        let missingFile = 0;
        let migrated = 0;
        let failed = 0;

        for (const user of users) {
            scanned++;
            const filename = extractLocalFilename(user.profileImage);

            if (!filename) {
                alreadyRemote++;
                continue;
            }

            const localPath = path.join(UPLOADS_DIR, filename);
            if (!fs.existsSync(localPath)) {
                missingFile++;
                console.warn(
                    `[Skip - Missing File] User ${user.email} (${user._id}) references "${user.profileImage}" but "${localPath}" does not exist.`
                );
                continue;
            }

            if (isDryRun) {
                console.log(
                    `[Dry Run] Would migrate "${localPath}" for user ${user.email} (${user._id}).`
                );
                migrated++;
                continue;
            }

            try {
                const folder =
                    user.role === "admin"
                        ? CLOUDINARY_FOLDERS.PROFILES
                        : CLOUDINARY_FOLDERS.EMPLOYEES;
                const uploaded = await uploadFileToCloudinary(localPath, { folder });

                user.profileImage = uploaded.url;
                user.image = {
                    url: uploaded.url,
                    publicId: uploaded.publicId
                };
                await user.save();

                migrated++;
                console.log(
                    `[Migrated] User ${user.email} -> ${uploaded.url} (${uploaded.publicId})`
                );
            } catch (err) {
                failed++;
                console.error(
                    `[Failed] Could not migrate image for user ${user.email} (${user._id}):`,
                    err.message || err
                );
            }
        }

        console.log("\n[Image Migration Summary]");
        console.log(`- Scanned users with profileImage: ${scanned}`);
        console.log(`- Already remote/Cloudinary URLs:  ${alreadyRemote}`);
        console.log(`- Missing local files (preserved): ${missingFile}`);
        console.log(`- ${isDryRun ? "Would migrate" : "Migrated"}:                  ${migrated}`);
        console.log(`- Failed:                          ${failed}`);
    } finally {
        await mongoose.disconnect();
    }
};

runMigration().catch((err) => {
    console.error("[Image Migration] Fatal error:", err.message || err);
    process.exit(1);
});
