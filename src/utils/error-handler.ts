import { toast } from "sonner";
import { ApiError } from "@/api/common/errors";

/**
 * Error categories for better error handling
 */
export enum ErrorCategory {
    NETWORK = "network",
    AUTHENTICATION = "authentication",
    AUTHORIZATION = "authorization",
    VALIDATION = "validation",
    SERVER = "server",
    UNKNOWN = "unknown"
}

/**
 * Categorize errors for appropriate handling
 */
export const categorizeError = (error: unknown): ErrorCategory => {
    // Network errors
    if (error instanceof Error && error.message.includes("Network Error")) {
        return ErrorCategory.NETWORK;
    }

    // API errors with status codes
    if (error instanceof ApiError) {
        if (error.statusCode === 401) {
            return ErrorCategory.AUTHENTICATION;
        }
        if (error.statusCode === 403) {
            return ErrorCategory.AUTHORIZATION;
        }
        if (error.statusCode === 400 || error.statusCode === 422) {
            return ErrorCategory.VALIDATION;
        }
        if (error.statusCode >= 500) {
            return ErrorCategory.SERVER;
        }
    }

    return ErrorCategory.UNKNOWN;
};

/**
 * Maps technical field names to user-friendly names
 */
const FIELD_NAME_MAP: Record<string, string> = {
    emailOrUsername: "Email or Member Name",
    identifier: "Email or Member Name",
    email: "Email",
    password: "Password",
    fullName: "Full Name",
    confirmPassword: "Confirm Password",
    username: "Username",
    name: "Name",
};

/**
 * Maps API error codes to user-friendly messages
 */
const ERROR_MESSAGE_MAP: Record<string, string> = {
    RESET_LOCKED: "Too many password reset attempts. Please try again after 24 hours.",
    EMAIL_REQUIRED: "Email is required",
    INVALID_USER: "User not found",
    INVALID_OR_EXPIRED_TOKEN: "Invalid or expired reset token",
    TOKEN_ALREADY_USED: "This reset link has already been used",
    TOKEN_EXPIRED: "Reset token has expired",
    WEAK_PASSWORD: "Password must be at least 8 characters long",
    INVALID_REQUEST: "Invalid request. Please check your input.",
    TOO_MANY_RESET_ATTEMPTS: "You've made too many password reset requests. Please wait 4 hours before trying again.",
    PLEASE_WAIT_BEFORE_RESENDING: "Please wait a moment before requesting a new code. You can resend in a few seconds.",
    OTP_RATE_LIMIT_EXCEEDED: "Too many OTP requests. Please wait before requesting another code.",
    ACCOUNT_NOT_VERIFIED: "Your account is not verified. Please verify your email address before signing in.",
    INVALID_CREDENTIALS: "Invalid email or password. Please check your credentials and try again.",
};

/**
 * Converts technical validation messages to user-friendly messages
 */
const convertValidationMessage = (msg: string, fieldName: string): string => {
    const friendlyFieldName = FIELD_NAME_MAP[fieldName] || fieldName;

    // Common validation message patterns
    if (msg.includes("must be at least")) {
        const match = msg.match(/must be at least (\d+) characters?/i);
        if (match) {
            return `${friendlyFieldName} must be at least ${match[1]} characters long`;
        }
    }
    if (msg.includes("must not be longer than")) {
        const match = msg.match(/must not be longer than (\d+) characters?/i);
        if (match) {
            return `${friendlyFieldName} must not exceed ${match[1]} characters`;
        }
    }
    if (msg.includes("is required") || msg.includes("required")) {
        return `${friendlyFieldName} is required`;
    }
    if (msg.includes("must be a valid")) {
        return `Please enter a valid ${friendlyFieldName.toLowerCase()}`;
    }
    if (msg.includes("must match")) {
        return `${friendlyFieldName} does not match`;
    }
    if (msg.includes("invalid") || msg.includes("Invalid")) {
        return `Invalid ${friendlyFieldName.toLowerCase()}`;
    }

    // Replace field name in the message if it exists
    return msg.replace(new RegExp(fieldName, "gi"), friendlyFieldName);
};

/**
 * Parses API validation errors and returns user-friendly messages
 */
export const parseApiValidationError = (error: unknown): string => {
    // Handle Axios errors
    if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as { response?: { data?: unknown; status?: number } };
        const responseData = axiosError.response?.data;
        const status = axiosError.response?.status;

        if (responseData && typeof responseData === "object") {
            const data = responseData as Record<string, unknown>;

            // Handle rate limiting (429 status)
            if (status === 429 && data.message === "RESET_LOCKED") {
                const errorData = data.data as { hoursRemaining?: number; lockedUntil?: string } | undefined;
                if (errorData?.hoursRemaining !== undefined) {
                    const hours = Math.ceil(errorData.hoursRemaining);
                    return `Too many password reset attempts. Please try again after ${hours} ${hours === 1 ? 'hour' : 'hours'}.`;
                }
                return ERROR_MESSAGE_MAP.RESET_LOCKED || "Too many password reset attempts. Please try again after 24 hours.";
            }

            // Handle error code mapping
            if (typeof data.message === "string" && ERROR_MESSAGE_MAP[data.message]) {
                return ERROR_MESSAGE_MAP[data.message];
            }

            // Handle array of validation errors: [{type:"field", msg:"...", path:"..."}]
            if (Array.isArray(data.message)) {
                const errors = data.message as Array<{ msg?: string; path?: string; message?: string }>;
                const userFriendlyErrors = errors
                    .map((err) => {
                        const msg = err.msg || err.message || "";
                        const path = err.path || "";
                        if (msg && path) {
                            return convertValidationMessage(msg, path);
                        }
                        return msg || "Validation error";
                    })
                    .filter(Boolean);

                if (userFriendlyErrors.length > 0) {
                    return userFriendlyErrors.join(". ");
                }
            }

            // Handle single validation error object
            if (data.message && typeof data.message === "object") {
                const msgObj = data.message as { msg?: string; path?: string; message?: string };
                const msg = msgObj.msg || msgObj.message || "";
                const path = msgObj.path || "";
                if (msg && path) {
                    return convertValidationMessage(msg, path);
                }
            }

            // Handle string message
            if (typeof data.message === "string") {
                return data.message;
            }
        }
    }

    // Handle ApiError
    if (error instanceof ApiError) {
        // Handle rate limiting (429 status)
        if (error.statusCode === 429 && error.message === "RESET_LOCKED") {
            if (error.details && typeof error.details === "object") {
                const details = error.details as Record<string, unknown>;
                const errorData = details.data as { hoursRemaining?: number; lockedUntil?: string } | undefined;
                if (errorData?.hoursRemaining !== undefined) {
                    const hours = Math.ceil(errorData.hoursRemaining);
                    return `Too many password reset attempts. Please try again after ${hours} ${hours === 1 ? 'hour' : 'hours'}.`;
                }
            }
            return ERROR_MESSAGE_MAP.RESET_LOCKED || "Too many password reset attempts. Please try again after 24 hours.";
        }

        // Handle error code mapping
        if (ERROR_MESSAGE_MAP[error.message]) {
            return ERROR_MESSAGE_MAP[error.message];
        }

        // Check if the message itself is an array (when normalized from array)
        if (Array.isArray(error.message)) {
            const errors = error.message as Array<{ msg?: string; path?: string; message?: string } | string>;
            const userFriendlyErrors = errors
                .map((err) => {
                    if (typeof err === "string") {
                        // If it's a string, try to parse it as JSON
                        try {
                            const parsed = JSON.parse(err);
                            if (parsed && typeof parsed === "object" && parsed.msg && parsed.path) {
                                return convertValidationMessage(parsed.msg, parsed.path);
                            }
                        } catch {
                            return err;
                        }
                        return err;
                    }
                    const msg = err.msg || err.message || "";
                    const path = err.path || "";
                    if (msg && path) {
                        return convertValidationMessage(msg, path);
                    }
                    return msg || "Validation error";
                })
                .filter(Boolean);

            if (userFriendlyErrors.length > 0) {
                return userFriendlyErrors.join(". ");
            }
        }

        // Check if details contain validation errors
        if (error.details && typeof error.details === "object") {
            const details = error.details as Record<string, unknown>;

            // Handle array of validation errors in details.message
            if (Array.isArray(details.message)) {
                const errors = details.message as Array<{ msg?: string; path?: string; message?: string }>;
                const userFriendlyErrors = errors
                    .map((err) => {
                        const msg = err.msg || err.message || "";
                        const path = err.path || "";
                        if (msg && path) {
                            return convertValidationMessage(msg, path);
                        }
                        return msg || "Validation error";
                    })
                    .filter(Boolean);

                if (userFriendlyErrors.length > 0) {
                    return userFriendlyErrors.join(". ");
                }
            }
        }

        // Fall back to error message
        return error.message;
    }

    // Handle Error objects
    if (error instanceof Error) {
        return error.message;
    }

    return "An error occurred. Please try again.";
};

/**
 * Get a user-friendly error message
 */
export const getUserFriendlyErrorMessage = (error: unknown): string => {
    // First try to parse validation errors
    const validationError = parseApiValidationError(error);
    if (validationError && validationError !== "An error occurred. Please try again.") {
        return validationError;
    }

    if (error instanceof ApiError) {
        return error.message;
    }

    if (error instanceof Error) {
        const category = categorizeError(error);

        switch (category) {
            case ErrorCategory.NETWORK:
                return "Network error. Please check your internet connection and try again.";
            case ErrorCategory.AUTHENTICATION:
                return "Authentication error. Please sign in again.";
            case ErrorCategory.AUTHORIZATION:
                return "You don't have permission to perform this action.";
            case ErrorCategory.VALIDATION:
                return error.message || "Please check your input and try again.";
            case ErrorCategory.SERVER:
                return "Server error. Our team has been notified and is working on it.";
            default:
                return "An unexpected error occurred. Please try again.";
        }
    }

    return "An unexpected error occurred. Please try again.";
};

/**
 * Handle errors globally with appropriate UI feedback
 */
export const handleError = (error: unknown): void => {
    const category = categorizeError(error);
    const message = getUserFriendlyErrorMessage(error);

    // Log error for debugging
    console.error("Error:", error);

    // Show toast notification based on error category
    switch (category) {
        case ErrorCategory.NETWORK:
            toast.error(message);
            break;
        case ErrorCategory.AUTHENTICATION:
            toast.error(message);
            // Could redirect to login page here if needed
            break;
        case ErrorCategory.AUTHORIZATION:
            toast.error(message);
            break;
        case ErrorCategory.VALIDATION:
            toast.error(message);
            break;
        case ErrorCategory.SERVER:
            toast.error(message);
            break;
        default:
            toast.error(message);
    }
};

/**
 * Wrap async functions with error handling
 */
export const withErrorHandling = <T>(
    fn: () => Promise<T>,
    customErrorHandler?: (error: unknown) => void
): Promise<T> => {
    return fn().catch((error) => {
        if (customErrorHandler) {
            customErrorHandler(error);
        } else {
            handleError(error);
        }
        throw error;
    });
};
