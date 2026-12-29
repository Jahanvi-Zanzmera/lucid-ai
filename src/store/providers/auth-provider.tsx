"use client";

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AuthUser } from "@/api/auth/type";
import { authApi } from "@/api/auth";
import { isTokenExpired, getStoredTokens, storeTokens, clearAuthData, getStoredUserData } from "@/utils/auth";

export type AuthContextValue = {
    isAuthenticated: boolean;
    setAuthenticated: (value: boolean) => void;
    currentUser: AuthUser | null;
    isLoading: boolean;
    setCurrentUser: (user: AuthUser | null) => void;
    logout: () => void;
    refreshToken: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const queryClient = useQueryClient();

    // Initialize state synchronously from localStorage to reduce first-paint flicker
    const { accessToken: initialAccessToken, refreshToken: initialRefreshToken } = getStoredTokens();
    const initialUser = getStoredUserData();
    const hasRefresh = !!initialRefreshToken;
    const hasValidAccess = !!initialAccessToken && !isTokenExpired(initialAccessToken);

    const [isAuthenticated, setAuthenticated] = useState<boolean>(hasValidAccess && hasRefresh);
    const [currentUser, setCurrentUser] = useState<AuthUser | null>(hasValidAccess && initialUser ? initialUser : null);
    // Loading only if we need to attempt a refresh (access expired but refresh exists)
    const [isLoading, setIsLoading] = useState<boolean>(!hasValidAccess && hasRefresh);

    const logout = useCallback(() => {
        // Clear client-side auth state
        clearAuthData();
        setAuthenticated(false);
        setCurrentUser(null);
        // Clear all React Query cache, especially notifications
        queryClient.clear();
        // Ask server to clear httpOnly cookies
        if (typeof window !== "undefined") {
            fetch("/api/auth/clear-session", { method: "POST" }).catch(() => { });
            // Clear Luci chat session flags so welcome screen shows on next login
            localStorage.removeItem('luci_has_started_chat');
            localStorage.removeItem('admin_luci_has_started_chat');
            localStorage.removeItem('luci_guest_id');
        }
    }, [queryClient]);

    const refreshToken = useCallback(async (): Promise<boolean> => {
        try {
            const { refreshToken: refreshTokenValue } = getStoredTokens();
            if (!refreshTokenValue) {
                logout();
                return false;
            }

            const response = await authApi.refreshToken({ refreshToken: refreshTokenValue });
            const { accessToken, refreshToken: newRefreshToken } = response.data;

            storeTokens(accessToken, newRefreshToken);

            return true;
        } catch (error) {
            console.error("Token refresh failed:", error);
            logout();
            return false;
        }
    }, [logout]);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const { accessToken, refreshToken: refreshTokenValue } = getStoredTokens();
                const userData = getStoredUserData();

                // If no refresh token, we cannot recover; ensure not loading so UI can redirect
                if (!refreshTokenValue) {
                    setAuthenticated(false);
                    setCurrentUser(null);
                    setIsLoading(false);
                    return;
                }

                // If access token is missing or expired but we have a refresh token -> try refresh
                if (!accessToken || isTokenExpired(accessToken)) {
                    const refreshSuccess = await refreshToken();
                    if (!refreshSuccess) {
                        setIsLoading(false);
                        return;
                    }
                }

                setAuthenticated(true);
                if (userData) {
                    setCurrentUser(userData);
                }
                setIsLoading(false);
            } catch (error) {
                console.error("Auth initialization failed:", error);
                logout();
                setIsLoading(false);
            }
        };

        initializeAuth();
    }, [refreshToken, logout]);

    // Set up periodic token refresh (every 20 minutes)
    useEffect(() => {
        if (!isAuthenticated) return;

        const interval = setInterval(async () => {
            const { accessToken } = getStoredTokens();
            if (accessToken && isTokenExpired(accessToken)) {
                await refreshToken();
            }
        }, 20 * 60 * 1000); // 20 minutes

        return () => clearInterval(interval);
    }, [isAuthenticated, refreshToken]);

    const value = useMemo<AuthContextValue>(() => ({
        isAuthenticated,
        setAuthenticated,
        currentUser,
        isLoading,
        setCurrentUser,
        logout,
        refreshToken
    }), [isAuthenticated, currentUser, logout, refreshToken, isLoading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}