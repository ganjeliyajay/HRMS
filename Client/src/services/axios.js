import axios from "axios";

const PRODUCTION_FALLBACK_URL = "/hrms";
const LOCALHOST_DEV_URL = import.meta.env?.PROD
    ? PRODUCTION_FALLBACK_URL
    : "http://localhost:4040/hrms";

const isLocalhostUrl = (value) =>
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(value);

export const resolveApiBaseUrl = (env = import.meta.env || {}) => {
    const isProduction = Boolean(env.PROD) || env.MODE === "production";
    const configured =
        (typeof env.VITE_API === "string" && env.VITE_API.trim()) ||
        (typeof env.VITE_API_URL === "string" && env.VITE_API_URL.trim()) ||
        "";

    if (configured) {
        if (isProduction && isLocalhostUrl(configured)) {
            return PRODUCTION_FALLBACK_URL;
        }
        return configured.replace(/\/+$/, "");
    }

    return isProduction ? PRODUCTION_FALLBACK_URL : LOCALHOST_DEV_URL;
};

const API_BASE = resolveApiBaseUrl();

const API = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

const AUTH_LIFECYCLE_PATH_RE = /(?:^|\/)auth\/(?:login|verify|logout)(?:[/?#]|$)/i;

export const shouldTriggerSessionExpiry = (error) => {
    if (!error || typeof error !== "object") return false;
    if (!error.response || error.response.status !== 401) return false;

    const requestUrl = typeof error.config?.url === "string" ? error.config.url.trim() : "";
    if (!requestUrl) return true;

    return !AUTH_LIFECYCLE_PATH_RE.test(requestUrl);
};

let onUnauthorizedCallback = null;

export const setUnauthorizedHandler = (handler) => {
    onUnauthorizedCallback = typeof handler === "function" ? handler : null;
};

// Response interceptor preserving full Axios error metadata while normalizing message
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (!error || typeof error !== "object") {
            return Promise.reject(new Error("An unexpected error occurred"));
        }

        const responseData = error.response?.data;
        const backendMessage =
            responseData &&
            typeof responseData === "object" &&
            typeof responseData.message === "string" &&
            responseData.message.trim()
                ? responseData.message.trim()
                : null;

        if (!error.response) {
            error.isNetworkError = true;
            error.normalizedMessage =
                "Unable to connect to the server. Please check your connection and try again.";
        } else {
            error.isNetworkError = false;
            error.normalizedMessage =
                backendMessage ||
                error.message ||
                "An unexpected error occurred";
        }

        if (backendMessage) {
            error.message = backendMessage;
        }

        if (onUnauthorizedCallback && shouldTriggerSessionExpiry(error)) {
            const sessionMessage =
                !backendMessage || /^unauthorized$/i.test(backendMessage)
                    ? "Your session has expired. Please sign in again."
                    : backendMessage;
            try {
                onUnauthorizedCallback({
                    message: sessionMessage,
                    status: error.response?.status ?? 401
                });
            } catch {
                // Never mask original Axios rejection if session-expiry callback fails
            }
        }

        return Promise.reject(error);
    }
);

export default API;
