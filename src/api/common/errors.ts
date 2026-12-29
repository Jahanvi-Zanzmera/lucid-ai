import axios, { AxiosError } from "axios";
import { ApiResponse, AppError } from "@/types/common";

/**
 * Normalizes error messages from various formats into a readable string
 */
function normalizeMessage(message: unknown): string {
    // Handle string messages directly
    if (typeof message === "string") return message;

    // Handle null/undefined
    if (message == null) return "An error occurred";

    // Handle array of messages
    if (Array.isArray(message)) {
        const parts = message
            .map((m) => (typeof m === "string" ? m : typeof m === "object" ? JSON.stringify(m) : String(m)))
            .filter(Boolean);
        return parts.join(", ");
    }

    // Handle object messages (common API error formats)
    if (typeof message === "object") {
        // Try to extract message from { message: "..." } format
        const maybeMsg = (message as { message?: unknown }).message;
        if (typeof maybeMsg === "string") return maybeMsg;

        // Handle array of messages in message property
        if (Array.isArray(maybeMsg)) {
            return maybeMsg.map((m) => (typeof m === "string" ? m : String(m))).join(", ");
        }

        // Try to find first string value in the object
        const values = Object.values(message as Record<string, unknown>);
        const firstString = values.find((v) => typeof v === "string") as string | undefined;
        if (firstString) return firstString;

        // Try to find first array value and join it
        const firstArray = values.find((v) => Array.isArray(v)) as unknown[] | undefined;
        if (firstArray) {
            return firstArray.map((v) => (typeof v === "string" ? v : String(v))).join(", ");
        }

        // Fall back to JSON stringification
        return JSON.stringify(message);
    }

    // Convert anything else to string
    return String(message);
}

/**
 * Enhanced API Error class with additional metadata
 */
export class ApiError extends Error implements AppError {
    public code?: string;
    public details?: Record<string, unknown>;

    constructor(
        public statusCode: number,
        message: unknown,
        options: { code?: string; details?: Record<string, unknown> } = {}
    ) {
        super(normalizeMessage(message));
        this.name = "ApiError";
        this.code = options.code;
        this.details = options.details;
    }
}

/**
 * Handles API errors consistently across the application
 */
export const handleApiError = (error: unknown): never => {
    // If already an ApiError, just rethrow
    if (error instanceof ApiError) {
        throw error;
    }

    // Handle Axios errors
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const responseData = axiosError.response?.data;

        // Handle structured API errors
        if (responseData && !responseData.success) {
            throw new ApiError(
                axiosError.response?.status || 500,
                responseData.message,
                {
                    code: axiosError.code,
                    details: responseData as unknown as Record<string, unknown>
                }
            );
        }

        // Handle other Axios errors
        throw new ApiError(
            axiosError.response?.status || 500,
            axiosError.message || "An error occurred",
            { code: axiosError.code }
        );
    }

    // Handle generic errors
    throw new ApiError(
        500,
        (error instanceof Error) ? error.message : "An unexpected error occurred"
    );
};


