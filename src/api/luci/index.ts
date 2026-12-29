/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiResponse } from "../common/types";
import { getStoredTokens } from "@/utils/auth";


// Backend API base URL
const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL;


export interface LuciMessage {
    role: "user" | "assistant";
    content: string;
    timestamp?: string;
    imageUrl?: string; // For displaying uploaded image in chat
    videoUrl?: string; // For displaying uploaded video in chat
}

export interface LuciChatRequest {
    message: string;
    userId: string;
    role?: "artist" | "buyer" | "guest";
    stream?: boolean;
    includeHistory?: boolean;
    useRAG?: boolean;
    imageUrl?: string;
    imageBase64?: string;
    videoUrl?: string;
    videoBase64?: string;
    sassinessLevel?: 'minimal' | 'general' | 'max';
}

export interface LuciAuthChatRequest {
    message: string;
    stream?: boolean;
    includeHistory?: boolean;
    useRAG?: boolean;
    imageUrl?: string;
    imageBase64?: string;
    videoUrl?: string;
    videoBase64?: string;
    sassinessLevel?: 'minimal' | 'general' | 'max';
}

export interface LuciChatResponse {
    success: boolean;
    response: string;
    intent?: {
        intent: string;
        confidence: number;
        entities: Record<string, any>;
    };
    sessionId: string;
    metadata?: {
        role: string;
        interactionCount: number;
        ragUsed: boolean;
        imageAnalyzed?: boolean;
        imageDescription?: string;
        videoAnalyzed?: boolean;
        videoDescription?: string;
        timestamp: string;
    };
    message?: string;
    timestamp?: string;
}

export const luciApi = {
    // Main Chat API - Direct call to backend
    chat: async (data: LuciChatRequest): Promise<ApiResponse<LuciChatResponse>> => {
        try {
            const response = await fetch(`${BACKEND_URL}/luci/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (result.success) {
                return {
                    success: true,
                    data: result,
                    message: "Success",
                };
            } else {
                return {
                    success: false,
                    data: null as any,
                    message: result.error || "Failed to get response",
                };
            }
        } catch (error: any) {
            console.error("Luci chat error:", error);
            return {
                success: false,
                data: null as any,
                message: error.message || "Network error",
            };
        }
    },

    // Authenticated Chat API - Uses JWT token from localStorage
    authenticatedChat: async (data: LuciAuthChatRequest): Promise<ApiResponse<LuciChatResponse>> => {
        try {
            // Get token from localStorage
            const { accessToken } = getStoredTokens();

            if (!accessToken) {
                return {
                    success: false,
                    data: null as any,
                    message: "No authentication token found. Please log in.",
                };
            }

            const response = await fetch(`${BACKEND_URL}/luci/chat/auth`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (result.success) {
                return {
                    success: true,
                    data: result,
                    message: "Success",
                };
            } else {
                return {
                    success: false,
                    data: null as any,
                    message: result.error || "Failed to get response",
                };
            }
        } catch (error: any) {
            console.error("Luci authenticated chat error:", error);
            return {
                success: false,
                data: null as any,
                message: error.message || "Network error",
            };
        }
    },

    // Get user session
    getSession: async (userId: string): Promise<ApiResponse<any>> => {
        try {
            const response = await fetch(`${BACKEND_URL}/luci/session/${userId}`);
            const result = await response.json();
            return { success: true, data: result, message: "Success" };
        } catch (error: any) {
            return { success: false, data: null, message: error.message };
        }
    },

    // Clear session
    clearSession: async (userId: string): Promise<ApiResponse<{ message: string }>> => {
        try {
            const response = await fetch(`${BACKEND_URL}/luci/session/${userId}`, {
                method: "DELETE",
            });
            const result = await response.json();
            return { success: true, data: result, message: "Session cleared" };
        } catch (error: any) {
            return { success: false, data: null as any, message: error.message };
        }
    },

    // Track activity
    trackActivity: async (data: { userId: string; type: string; data?: any }): Promise<ApiResponse<{ success: boolean }>> => {
        try {
            const response = await fetch(`${BACKEND_URL}/luci/track`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const result = await response.json();
            return { success: true, data: result, message: "Tracked" };
        } catch (error: any) {
            return { success: false, data: { success: false }, message: error.message };
        }
    },

    // Health check
    health: async (): Promise<ApiResponse<{ status: string; agent: string; version: string; timestamp: string }>> => {
        try {
            const response = await fetch(`${BACKEND_URL}/luci/health`);
            const result = await response.json();
            return { success: true, data: result, message: "Healthy" };
        } catch (error: any) {
            return { success: false, data: null as any, message: error.message };
        }
    },
};

// ============================================================================
// ADMIN LUCI API
// ============================================================================

export interface AdminChatRequest {
    message: string;
    includeHistory?: boolean;
}

export interface AdminChatResponse {
    success: boolean;
    response: string;
    suggestions?: string[];
    intent?: string;
    confidence?: number;
    sessionId: string;
    metadata?: {
        role: string;
        interactionCount: number;
        responseTime: number;
    };
}

export interface AdminQuickAction {
    label: string;
    query: string;
}

export const adminLuciApi = {
    // Admin Chat API - Requires admin authentication
    chat: async (data: AdminChatRequest): Promise<ApiResponse<AdminChatResponse>> => {
        try {
            const { accessToken } = getStoredTokens();

            if (!accessToken) {
                return {
                    success: false,
                    data: null as any,
                    message: "No authentication token found. Please log in.",
                };
            }

            const response = await fetch(`${BACKEND_URL}/luci/admin/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (result.success) {
                return {
                    success: true,
                    data: result,
                    message: "Success",
                };
            } else {
                return {
                    success: false,
                    data: null as any,
                    message: result.error || "Failed to get response",
                };
            }
        } catch (error: any) {
            console.error("Admin Luci chat error:", error);
            return {
                success: false,
                data: null as any,
                message: error.message || "Network error",
            };
        }
    },

    // Get quick actions for admin
    getQuickActions: async (): Promise<ApiResponse<{ quickActions: AdminQuickAction[]; suggestedQueries: string[] }>> => {
        try {
            const { accessToken } = getStoredTokens();

            if (!accessToken) {
                return {
                    success: false,
                    data: null as any,
                    message: "No authentication token found.",
                };
            }

            const response = await fetch(`${BACKEND_URL}/luci/admin/quick-actions`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                },
            });

            const result = await response.json();
            return { success: true, data: result, message: "Success" };
        } catch (error: any) {
            return { success: false, data: null as any, message: error.message };
        }
    },
};

