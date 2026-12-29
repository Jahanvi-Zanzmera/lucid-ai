import axios from "@/lib/axios";
import axios_original, { CancelToken } from "axios";
import { ApiResponse } from "./types";
import { FilterParams } from "@/types/common";
import { handleApiError } from "./errors";

/**
 * API configuration options for requests
 */
export interface ApiConfig {
    /** Custom headers to send with the request */
    headers?: Record<string, string>;
    /** AbortSignal for request cancellation */
    signal?: AbortSignal;
    /** CancelToken for request cancellation (alternative to AbortSignal) */
    cancelToken?: CancelToken;
    /** Request timeout in milliseconds */
    timeout?: number;
    /** Whether to include credentials */
    withCredentials?: boolean;
    /** Response type */
    responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
    /** Additional custom options */
    [key: string]: unknown;
}

/**
 * Creates a cancellable request token
 * @returns Object with cancel token and cancel function
 */
export const createCancelToken = () => {
    // Use the original axios package, not our instance
    const source = axios_original.CancelToken.source();
    return {
        token: source.token,
        cancel: (message?: string) => source.cancel(message)
    };
};

/**
 * Creates an API client for a specific base URL
 * @param baseUrl The base URL for all API requests
 * @returns API client with methods for different HTTP verbs
 */
export const createApi = (baseUrl: string) => ({
    /**
     * Perform a POST request
     * @param endpoint API endpoint path
     * @param payload Request body
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    post: async <T, P = unknown>(
        endpoint: string,
        payload: P,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.post<ApiResponse<T>>(url, payload, config);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a PUT request
     * @param endpoint API endpoint path
     * @param payload Request body
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    put: async <T, P = unknown>(
        endpoint: string,
        payload: P,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.put<ApiResponse<T>>(url, payload, config);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a GET request
     * @param endpoint API endpoint path
     * @param params URL query parameters
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    get: async <T>(
        endpoint: string,
        params?: FilterParams,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.get<ApiResponse<T>>(url, {
                ...config,
                params
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a PATCH request
     * @param endpoint API endpoint path
     * @param payload Request body
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    patch: async <T, P = unknown>(
        endpoint: string,
        payload: P,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.patch<ApiResponse<T>>(url, payload, config);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a DELETE request
     * @param endpoint API endpoint path
     * @param payload Optional request body
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    delete: async <T = void, P = void>(
        endpoint: string,
        payload?: P,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = payload
                ? await axios.delete<ApiResponse<T>>(url, {
                    ...config,
                    data: payload
                })
                : await axios.delete<ApiResponse<T>>(url, config);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a POST request with FormData (for file uploads)
     * @param endpoint API endpoint path
     * @param formData FormData object containing form fields and files
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    postFormData: async <T>(
        endpoint: string,
        formData: FormData,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.post<ApiResponse<T>>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers
                }
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a PATCH request with FormData (for file uploads)
     * @param endpoint API endpoint path
     * @param formData FormData object containing form fields and files
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    patchFormData: async <T>(
        endpoint: string,
        formData: FormData,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.patch<ApiResponse<T>>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers
                }
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Perform a PUT request with FormData (for file uploads)
     * @param endpoint API endpoint path
     * @param formData FormData object containing form fields and files
     * @param config Additional request configuration
     * @returns Promise resolving to the API response
     */
    putFormData: async <T>(
        endpoint: string,
        formData: FormData,
        config?: ApiConfig
    ): Promise<ApiResponse<T>> => {
        try {
            const url = `${baseUrl}${endpoint}`;
            const response = await axios.put<ApiResponse<T>>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers
                }
            });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },
});


