/**
 * Shared authentication utilities
 * Centralizes auth-related functions that were previously duplicated
 */

/**
 * Check if a JWT token is expired (with configurable buffer time)
 * @param token The JWT token to check
 * @param bufferSeconds Time in seconds before actual expiration to consider token expired (default: 300s/5min)
 * @returns boolean indicating if token is expired or will expire soon
 */
export const isTokenExpired = (token: string, bufferSeconds = 300): boolean => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        return payload.exp < (currentTime + bufferSeconds);
    } catch {
        return true;
    }
};

/**
 * Get stored auth tokens from localStorage
 * Safely handles SSR context where localStorage isn't available
 */
export const getStoredTokens = () => {
    if (typeof window === "undefined") {
        return { accessToken: null, refreshToken: null };
    }

    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");

    return { accessToken, refreshToken };
};

/**
 * Store auth tokens in localStorage
 * Safely handles SSR context where localStorage isn't available
 */
export const storeTokens = (accessToken: string, refreshToken: string) => {
    if (typeof window !== "undefined") {
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
    }
};

/**
 * Clear all auth data from localStorage
 * Safely handles SSR context where localStorage isn't available
 */
export const clearAuthData = () => {
    if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("currentUser");
    }
};

/**
 * Get current user data from localStorage
 * Safely handles SSR context where localStorage isn't available
 */
export const getStoredUserData = () => {
    if (typeof window === "undefined") {
        return null;
    }

    const userData = localStorage.getItem("currentUser");
    return userData ? JSON.parse(userData) : null;
};

/**
 * Store user data in localStorage
 * Safely handles SSR context where localStorage isn't available
 */
export const storeUserData = (userData: unknown) => {
    if (typeof window !== "undefined") {
        localStorage.setItem("currentUser", JSON.stringify(userData));
    }
};
