import axios from "axios";

const API_BASE = import.meta.env.VITE_API || import.meta.env.VITE_API_URL || "http://localhost:4040/hrms";

const API = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

// Response interceptor for consistent error extraction
API.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.message ||
            error.message ||
            "An unexpected error occurred";
        return Promise.reject(new Error(message));
    }
);

export default API;