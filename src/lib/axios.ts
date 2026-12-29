/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosError } from "axios";
import {  getStoredTokens, storeTokens, clearAuthData } from "@/utils/auth";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const api = axios.create({
    baseURL,
    withCredentials: true,
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
}> = [];

// Process failed requests queue
const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) {
            reject(error);
        } else {
            resolve(token);
        }
    });

    failedQueue = [];
};

// Attach access token if stored
api.interceptors.request.use((config) => {
    const { accessToken } = getStoredTokens();
    if (accessToken) {
        config.headers = config.headers ?? {};
        (config.headers as Record<string, string>)["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
});

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as any;
        const url = (originalRequest?.url || "") as string;

        // Do NOT trigger global auth redirect for login request itself
        if (error.response?.status === 401 && url.includes("/auth/sign-in")) {
            return Promise.reject(error);
        }

        // Check if error is 401 and we have a refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // If already refreshing, queue this request
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((token) => {
                    originalRequest.headers['Authorization'] = `Bearer ${token}`;
                    return api(originalRequest);
                }).catch((err) => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const { refreshToken: refreshTokenValue } = getStoredTokens();

            if (refreshTokenValue) {
                try {
                    // Make direct API call to avoid circular dependency
                    const refreshResponse = await axios.post(`${baseURL}/auth/refresh-token`, {
                        refreshToken: refreshTokenValue
                    });

                    const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data.data;

                    // Update tokens
                    storeTokens(accessToken, newRefreshToken);

                    // Update the original request with new token
                    originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;

                    // Process queued requests
                    processQueue(null, accessToken);

                    return api(originalRequest);
                } catch (refreshError) {
                    // Refresh failed, clear tokens and redirect to signin
                    clearAuthData();
                    if (typeof window !== "undefined") {
                        window.location.href = "/signin";
                    }

                    processQueue(refreshError, null);
                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            } else {
                // No refresh token, redirect to signin (except for sign-in endpoint handled above)
                clearAuthData();
                if (typeof window !== "undefined") {
                    window.location.href = "/signin";
                }
                return Promise.reject(error);
            }
        }

        return Promise.reject(error);
    }
);

export default api;


