/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    UpdateProfileRequest,
    UpdateProfileResponse,
    ChangePasswordRequest,
    ChangePasswordResponse,
    UserProfile,
    UploadAvatarRequest,
    UploadAvatarResponse,
    UploadFeaturedImageRequest,
    UploadFeaturedImageResponse
} from "../common/profile-types";
import { ApiResponse } from "../common/types";
import { createApi } from "../common/api-factory";
import {
    NotificationResponse,
    NotificationFilters,
    MarkNotificationAsReadResponse,
    MarkAllNotificationsAsReadResponse,
    NotificationPreferences,
    UpdateNotificationPreferencesRequest,
    LuciPreferences,
    UpdateLuciPreferencesRequest
} from "./types";

const api = createApi("/user");

export const userApi = {
    // Get current user profile
    getCurrentUser: () => api.get<UserProfile>("/me") as Promise<ApiResponse<UserProfile>>,

    // Get user by ID
    getUserById: (id: string) =>
        api.get<UserProfile>(`/${id}`) as Promise<ApiResponse<UserProfile>>,

    // Update profile information
    updateProfile: (payload: UpdateProfileRequest) =>
        api.put<UpdateProfileResponse, UpdateProfileRequest>("/update-profile", payload) as Promise<ApiResponse<UpdateProfileResponse>>,

    // Change password
    changePassword: (payload: ChangePasswordRequest) =>
        api.post<ChangePasswordResponse, ChangePasswordRequest>("/change-password", payload) as Promise<ApiResponse<ChangePasswordResponse>>,

    // Upload avatar
    uploadAvatar: (formData: FormData) =>
        api.post<UploadAvatarResponse, FormData>("/upload-avatar", formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        }) as Promise<ApiResponse<UploadAvatarResponse>>,

    // Upload featured image/banner
    uploadFeaturedImage: (formData: FormData) =>
        api.post<UploadFeaturedImageResponse, FormData>("/upload-featured-image", formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        }) as Promise<ApiResponse<UploadFeaturedImageResponse>>,

    // Get user notifications
    getNotifications: (filters?: NotificationFilters) =>
        api.get<NotificationResponse>("/notifications", filters) as Promise<ApiResponse<NotificationResponse>>,

    // Mark notification as read
    markNotificationAsRead: (notificationId: string) =>
        api.patch<MarkNotificationAsReadResponse>(`/notifications/${notificationId}/read`, {}) as Promise<ApiResponse<MarkNotificationAsReadResponse>>,

    // Mark all notifications as read
    markAllNotificationsAsRead: () =>
        api.patch<MarkAllNotificationsAsReadResponse>("/notifications/mark-read", {}) as Promise<ApiResponse<MarkAllNotificationsAsReadResponse>>,

    // Get notification preferences
    getNotificationPreferences: () =>
        api.get<NotificationPreferences>("/notification-preferences") as Promise<ApiResponse<NotificationPreferences>>,

    // Update notification preferences
    updateNotificationPreferences: (payload: UpdateNotificationPreferencesRequest) =>
        api.put<NotificationPreferences, UpdateNotificationPreferencesRequest>("/notification-preferences", payload) as Promise<ApiResponse<NotificationPreferences>>,

    // Get LUCI AI preferences
    getLuciPreferences: () =>
        api.get<LuciPreferences>("/luci-preferences") as Promise<ApiResponse<LuciPreferences>>,

    // Update LUCI AI preferences
    updateLuciPreferences: (payload: UpdateLuciPreferencesRequest) =>
        api.put<LuciPreferences, UpdateLuciPreferencesRequest>("/luci-preferences", payload) as Promise<ApiResponse<LuciPreferences>>,
};