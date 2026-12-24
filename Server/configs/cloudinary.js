import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_FOLDERS = Object.freeze({
    EMPLOYEES: "hrms/employees",
    PROFILES: "hrms/profiles",
    DEPARTMENTS: "hrms/departments",
    OTHER: "hrms/other"
});

const REQUIRED_ENV_VARS = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET"
];

/**
 * Returns the list of missing Cloudinary environment variable names.
 */
export const getMissingCloudinaryVars = () => {
    return REQUIRED_ENV_VARS.filter((key) => {
        const value = process.env[key];
        return typeof value !== "string" || value.trim().length === 0;
    });
};

/**
 * Checks whether all required Cloudinary credentials are configured.
 */
export const isCloudinaryConfigured = () => getMissingCloudinaryVars().length === 0;

/**
 * Validates Cloudinary credentials and throws a structured error if missing.
 */
export const validateCloudinaryConfig = () => {
    const missing = getMissingCloudinaryVars();
    if (missing.length > 0) {
        const error = new Error(
            `Cloudinary configuration is incomplete. Missing environment variable(s): ${missing.join(", ")}`
        );
        error.status = 500;
        error.code = "CLOUDINARY_NOT_CONFIGURED";
        throw error;
    }
};

/**
 * Logs Cloudinary configuration status at server startup without exposing secrets.
 */
export const logCloudinaryStartupStatus = () => {
    const missing = getMissingCloudinaryVars();
    if (missing.length > 0) {
        console.warn(
            `[Cloudinary] Warning: Missing environment variable(s): ${missing.join(", ")}. Image uploads will fail until configured.`
        );
        return false;
    }
    configureCloudinary();
    console.log(`[Cloudinary] Configured for cloud "${process.env.CLOUDINARY_CLOUD_NAME.trim()}".`);
    return true;
};

/**
 * Configures and returns the Cloudinary v2 client.
 */
export const configureCloudinary = () => {
    validateCloudinaryConfig();
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
        api_key: process.env.CLOUDINARY_API_KEY.trim(),
        api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
        secure: true
    });
    return cloudinary;
};

const DEFAULT_IMAGE_TRANSFORMATION = [
    { width: 800, height: 800, crop: "limit" },
    { quality: "auto:good", fetch_format: "auto" }
];

const buildOptimizedUrl = (result) => {
    if (!result) return "";
    if (result.secure_url) return result.secure_url;
    if (result.url && result.url.startsWith("http://")) {
        return result.url.replace(/^http:\/\//i, "https://");
    }
    return result.url || "";
};

/**
 * Uploads an in-memory image buffer directly to Cloudinary via upload_stream.
 */
export const uploadBufferToCloudinary = (buffer, options = {}) => {
    return new Promise((resolve, reject) => {
        if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
            const err = new Error("Uploaded image buffer is empty or invalid.");
            err.status = 400;
            return reject(err);
        }

        let client;
        try {
            client = configureCloudinary();
        } catch (configError) {
            return reject(configError);
        }

        const {
            folder = CLOUDINARY_FOLDERS.EMPLOYEES,
            publicId,
            transformation = DEFAULT_IMAGE_TRANSFORMATION
        } = options;

        const uploadOptions = {
            folder,
            resource_type: "image",
            unique_filename: true,
            overwrite: false,
            transformation
        };

        if (publicId) {
            uploadOptions.public_id = publicId;
        }

        const uploadStream = client.uploader.upload_stream(uploadOptions, (error, result) => {
            if (error) {
                const uploadError = new Error(
                    error.message || "Failed to upload image to Cloudinary."
                );
                uploadError.status = error.http_code && error.http_code >= 400 && error.http_code < 600
                    ? error.http_code
                    : 502;
                uploadError.code = "CLOUDINARY_UPLOAD_FAILED";
                return reject(uploadError);
            }

            if (!result || (!result.secure_url && !result.url) || !result.public_id) {
                const invalidResErr = new Error("Cloudinary returned an incomplete upload response.");
                invalidResErr.status = 502;
                invalidResErr.code = "CLOUDINARY_INVALID_RESPONSE";
                return reject(invalidResErr);
            }

            return resolve({
                url: buildOptimizedUrl(result),
                publicId: result.public_id,
                width: result.width,
                height: result.height,
                format: result.format,
                bytes: result.bytes
            });
        });

        uploadStream.end(buffer);
    });
};

/**
 * Uploads a local file path to Cloudinary (used by the legacy migration utility).
 */
export const uploadFileToCloudinary = async (filePath, options = {}) => {
    const client = configureCloudinary();
    const {
        folder = CLOUDINARY_FOLDERS.EMPLOYEES,
        transformation = DEFAULT_IMAGE_TRANSFORMATION
    } = options;

    const result = await client.uploader.upload(filePath, {
        folder,
        resource_type: "image",
        unique_filename: true,
        overwrite: false,
        transformation
    });

    return {
        url: buildOptimizedUrl(result),
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes
    };
};

/**
 * Safely deletes an image from Cloudinary by public_id.
 * Missing or already-deleted assets are handled gracefully without throwing.
 */
export const deleteFromCloudinary = async (publicId) => {
    if (!publicId || typeof publicId !== "string" || !publicId.trim()) {
        return { deleted: false, reason: "missing_public_id" };
    }

    if (!isCloudinaryConfigured()) {
        console.warn(`[Cloudinary] Skipping cleanup for "${publicId}" because Cloudinary is not configured.`);
        return { deleted: false, reason: "not_configured" };
    }

    try {
        const client = configureCloudinary();
        const response = await client.uploader.destroy(publicId.trim(), {
            resource_type: "image",
            invalidate: true
        });

        const deleted = response?.result === "ok" || response?.result === "not found";
        return {
            deleted,
            result: response?.result || "unknown"
        };
    } catch (error) {
        console.error(`[Cloudinary] Failed to delete asset "${publicId}":`, error.message || error);
        return {
            deleted: false,
            error: error.message || "Cloudinary deletion failed"
        };
    }
};

export default cloudinary;
