import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/axios";

/**
 * Extracts a structured, serializable error payload from Axios/runtime errors
 * while distinguishing network failures, 4xx auth/validation errors, 5xx server
 * errors, and unexpected responses.
 */
export const extractAuthError = (error, fallbackMessage = "Authentication request failed.") => {
    if (!error || typeof error !== "object") {
        return {
            message: typeof error === "string" && error.trim() ? error : fallbackMessage,
            status: null,
            errorType: "unexpected",
            isNetworkError: false
        };
    }

    const hasResponse = Boolean(error.response);
    if (!hasResponse && (error.isNetworkError || error.request || error.code === "ERR_NETWORK" || error.code === "ECONNABORTED")) {
        return {
            message: "Unable to connect to the server. Please ensure the backend service is available and try again.",
            status: null,
            errorType: "network",
            isNetworkError: true
        };
    }

    if (hasResponse) {
        const status = typeof error.response.status === "number" ? error.response.status : null;
        const data = error.response.data;
        const backendMessage =
            data &&
            typeof data === "object" &&
            !Array.isArray(data) &&
            typeof data.message === "string" &&
            data.message.trim()
                ? data.message.trim()
                : null;

        if (status !== null && status >= 500) {
            return {
                message: backendMessage
                    ? `Server error (${status}): ${backendMessage}`
                    : `Internal server error (${status}). Please try again later.`,
                status,
                errorType: "server",
                isNetworkError: false
            };
        }

        if (status !== null && status >= 400 && status < 500) {
            return {
                message: backendMessage || (status === 401 ? "Invalid credentials." : fallbackMessage),
                status,
                errorType: status === 401 || status === 403 ? "auth" : "validation",
                isNetworkError: false
            };
        }

        return {
            message: backendMessage || error.normalizedMessage || error.message || fallbackMessage,
            status,
            errorType: "unexpected",
            isNetworkError: false
        };
    }

    return {
        message: error.normalizedMessage || error.message || fallbackMessage,
        status: null,
        errorType: "unexpected",
        isNetworkError: false
    };
};

const isPlainObject = (value) =>
    Boolean(value) && typeof value === "object" && !Array.isArray(value);

export const authLogin = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
    try {
        const res = await API.post(`/auth/login`, data);
        const payload = res?.data;

        if (!isPlainObject(payload)) {
            return rejectWithValue({
                message: "Unexpected response format received from server.",
                status: res?.status ?? null,
                errorType: "unexpected",
                isNetworkError: false
            });
        }

        if (payload.success === false) {
            return rejectWithValue({
                message:
                    typeof payload.message === "string" && payload.message.trim()
                        ? payload.message.trim()
                        : "Authentication failed.",
                status: res?.status ?? null,
                errorType: "auth",
                isNetworkError: false
            });
        }

        if (!isPlainObject(payload.user) || !payload.user.role) {
            return rejectWithValue({
                message: "Unexpected login response: missing user details.",
                status: res?.status ?? null,
                errorType: "unexpected",
                isNetworkError: false
            });
        }

        return payload;
    } catch (error) {
        return rejectWithValue(extractAuthError(error, "Authentication failed. Please try again."));
    }
});

export const verifyUser = createAsyncThunk("auth/verifyUser", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`/auth/verify`);
        const payload = res?.data;

        if (!isPlainObject(payload) || payload.success === false || !isPlainObject(payload.user)) {
            return rejectWithValue({
                message:
                    isPlainObject(payload) && typeof payload.message === "string" && payload.message.trim()
                        ? payload.message.trim()
                        : "Unexpected session verification response.",
                status: res?.status ?? null,
                errorType: "unexpected",
                isNetworkError: false
            });
        }

        return payload;
    } catch (error) {
        return rejectWithValue(extractAuthError(error, "Session verification failed."));
    }
});

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
    try {
        const res = await API.get(`/auth/logout`);
        const payload = res?.data;

        if (!isPlainObject(payload) || payload.success === false) {
            return rejectWithValue({
                message:
                    isPlainObject(payload) && typeof payload.message === "string" && payload.message.trim()
                        ? payload.message.trim()
                        : "Unexpected logout response.",
                status: res?.status ?? null,
                errorType: "unexpected",
                isNetworkError: false
            });
        }

        return payload;
    } catch (error) {
        return rejectWithValue(extractAuthError(error, "Logout failed."));
    }
});
