export const toThunkError = (error, fallback = "Request failed") => {
    if (error?.response?.data && typeof error.response.data === "object") {
        return error.response.data;
    }

    if (typeof error?.response?.data === "string" && error.response.data.trim()) {
        return { message: error.response.data.trim() };
    }

    return {
        message: error?.normalizedMessage || error?.message || fallback,
        status: error?.status ?? error?.response?.status ?? null,
        isNetworkError: Boolean(error?.isNetworkError),
    };
};
