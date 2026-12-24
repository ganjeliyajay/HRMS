import { createSlice } from "@reduxjs/toolkit";
import { authLogin, logout, verifyUser } from "./AuthThunk";
import { updateMyProfile } from "../employees/EmployeesThunk";

const initialState = {
    loading: false,
    initialized: false,
    error: null,
    errorStatus: null,
    errorType: null,
    isNetworkError: false,
    sessionExpired: false,
    user: null
};

const extractRejectedDetails = (action, fallbackMessage) => {
    const payload = action?.payload;

    if (typeof payload === "string" && payload.trim()) {
        return {
            message: payload.trim(),
            status: null,
            errorType: null,
            isNetworkError: false
        };
    }

    if (payload && typeof payload === "object") {
        return {
            message:
                typeof payload.message === "string" && payload.message.trim()
                    ? payload.message.trim()
                    : action?.error?.message || fallbackMessage,
            status: payload.status ?? null,
            errorType: payload.errorType ?? null,
            isNetworkError: Boolean(payload.isNetworkError)
        };
    }

    return {
        message: action?.error?.message || fallbackMessage,
        status: null,
        errorType: null,
        isNetworkError: false
    };
};

const clearErrorFields = (state) => {
    state.error = null;
    state.errorStatus = null;
    state.errorType = null;
    state.isNetworkError = false;
    state.sessionExpired = false;
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        clearAuthError: (state) => {
            clearErrorFields(state);
        },
        expireSession: (state, action) => {
            state.loading = false;
            state.initialized = true;
            state.user = null;
            state.error =
                (typeof action?.payload?.message === "string" && action.payload.message.trim()) ||
                "Your session has expired. Please sign in again.";
            state.errorStatus = action?.payload?.status ?? 401;
            state.errorType = "auth";
            state.isNetworkError = false;
            state.sessionExpired = true;
        }
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(authLogin.pending, (state) => {
                state.loading = true;
                clearErrorFields(state);
            })
            .addCase(authLogin.fulfilled, (state, action) => {
                state.loading = false;
                state.initialized = true;
                state.user = action.payload?.user ?? null;
                clearErrorFields(state);
            })
            .addCase(authLogin.rejected, (state, action) => {
                state.loading = false;
                const details = extractRejectedDetails(
                    action,
                    "Authentication failed. Please try again."
                );
                state.error = details.message;
                state.errorStatus = details.status;
                state.errorType = details.errorType;
                state.isNetworkError = details.isNetworkError;
            })

            // Verify user session
            .addCase(verifyUser.pending, (state) => {
                state.loading = true;
                clearErrorFields(state);
            })
            .addCase(verifyUser.fulfilled, (state, action) => {
                state.loading = false;
                state.initialized = true;
                state.user = action.payload?.user ?? null;
                clearErrorFields(state);
            })
            .addCase(verifyUser.rejected, (state, action) => {
                state.loading = false;
                state.initialized = true;
                state.user = null;
                const details = extractRejectedDetails(action, null);
                // 401/403 during initial session check simply indicates an unauthenticated visitor
                if (details.status === 401 || details.status === 403) {
                    clearErrorFields(state);
                } else {
                    state.error = details.message;
                    state.errorStatus = details.status;
                    state.errorType = details.errorType;
                    state.isNetworkError = details.isNetworkError;
                }
            })

            // Logout
            .addCase(logout.pending, (state) => {
                state.loading = true;
                clearErrorFields(state);
            })
            .addCase(logout.fulfilled, (state) => {
                state.loading = false;
                state.user = null;
                clearErrorFields(state);
            })
            .addCase(logout.rejected, (state, action) => {
                state.loading = false;
                const details = extractRejectedDetails(action, "Logout failed.");
                state.error = details.message;
                state.errorStatus = details.status;
                state.errorType = details.errorType;
                state.isNetworkError = details.isNetworkError;
            })

            // Keep auth user synced when profile is updated
            .addCase(updateMyProfile.fulfilled, (state, action) => {
                const updatedUser = action.payload?.user;
                if (updatedUser && state.user) {
                    state.user = {
                        ...state.user,
                        name: updatedUser.name ?? state.user.name,
                        profileImage: updatedUser.profileImage ?? state.user.profileImage,
                        image: updatedUser.image ?? state.user.image
                    };
                }
            });
    }
});

export const { clearAuthError, expireSession } = authSlice.actions;
export default authSlice.reducer;
