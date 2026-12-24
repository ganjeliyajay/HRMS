export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_MIME_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
];
export const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export const DEFAULT_AVATAR_URL =
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80";

const isLocalhostUrl = (value) =>
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(value);

const getDefaultEnv = () => {
    const env = import.meta.env || {};
    return {
        PROD: env.PROD,
        MODE: env.MODE,
        VITE_API_IMAGE: env.VITE_API_IMAGE,
        VITE_API: env.VITE_API,
        VITE_API_URL: env.VITE_API_URL
    };
};

/**
 * Derives a legacy /uploads base URL only when needed for pre-Cloudinary local paths.
 * Never uses localhost or 127.0.0.1 in production builds.
 */
export const getLegacyUploadsBaseUrl = (env = getDefaultEnv()) => {
    const isProduction = Boolean(env?.PROD) || env?.MODE === "production";
    const explicitImageBase =
        typeof env?.VITE_API_IMAGE === "string" ? env.VITE_API_IMAGE.trim() : "";

    if (explicitImageBase) {
        if (isProduction && isLocalhostUrl(explicitImageBase)) {
            return "/uploads";
        }
        return explicitImageBase.replace(/\/+$/, "");
    }

    const apiBase =
        (typeof env?.VITE_API === "string" && env.VITE_API.trim()) ||
        (typeof env?.VITE_API_URL === "string" && env.VITE_API_URL.trim()) ||
        "";

    if (apiBase) {
        if (isProduction && isLocalhostUrl(apiBase)) {
            return "/uploads";
        }
        const cleaned = apiBase.replace(/\/+$/, "");
        if (cleaned.endsWith("/hrms")) {
            return `${cleaned.slice(0, -5)}/uploads`;
        }
        if (/^https?:\/\//i.test(cleaned)) {
            return `${cleaned}/uploads`;
        }
    }

    return "/uploads";
};

/**
 * Resolves a profile image value (Cloudinary HTTPS URL, legacy local path/filename,
 * blob/data URL, or { url, publicId } object) to a renderable URL or null.
 */
export const resolveProfileImageUrl = (profileImage, env = getDefaultEnv()) => {
    if (!profileImage) return null;

    const raw =
        typeof profileImage === "object"
            ? profileImage.url || ""
            : String(profileImage);

    const trimmed = raw.trim();
    if (!trimmed) return null;

    if (
        trimmed.startsWith("https://") ||
        trimmed.startsWith("http://") ||
        trimmed.startsWith("data:") ||
        trimmed.startsWith("blob:")
    ) {
        return trimmed;
    }

    // Handle legacy local paths like "/uploads/avatar.jpg", "uploads/avatar.jpg", or "avatar.jpg"
    const normalizedPath = trimmed.replace(/^\/+/, "").replace(/^uploads\//i, "");
    if (!normalizedPath) return null;

    const base = getLegacyUploadsBaseUrl(env).replace(/\/+$/, "");
    return `${base}/${normalizedPath}`;
};

/**
 * Validates a File before previewing or uploading to the backend.
 */
export const validateImageFile = (file) => {
    if (!file) {
        return { valid: false, error: "No image file selected." };
    }

    const fileName = (file.name || "").toLowerCase();
    const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => fileName.endsWith(ext));
    const mime = (file.type || "").toLowerCase();
    const hasValidMime = ALLOWED_IMAGE_MIME_TYPES.includes(mime);

    if (!hasValidExt || !hasValidMime) {
        return {
            valid: false,
            error: "Only JPG, JPEG, PNG, and WEBP images are allowed."
        };
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return {
            valid: false,
            error: "Image size must not exceed 5MB."
        };
    }

    return { valid: true, error: null };
};

export const getNameInitial = (name, fallback = "E") => {
    const trimmed = typeof name === "string" ? name.trim() : "";
    return trimmed ? trimmed.charAt(0).toUpperCase() : fallback;
};
