export type NotificationType = 'sale' | 'payout' | 'flagged' | 'system';

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    message: string;
    read: boolean;
    createdAt: string;
}

export interface NotificationFilters {
    type?: NotificationType;
    read?: boolean;
    page?: number;
    limit?: number;
}

export interface NotificationResponse {
    notifications: Notification[];
    unreadCount: number;
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

export interface MarkNotificationAsReadResponse {
    notification: Notification;
    unreadCount: number;
}

export interface MarkAllNotificationsAsReadResponse {
    modifiedCount: number;
    unreadCount: number;
}

export interface NotificationPreferences {
    id: string;
    userId: string;
    preferences: {
        inApp: {
            commissionRequests: boolean;
            payoutUpdates: boolean;
            systemUpdates: boolean;
            messages?: boolean;
            artworkSales?: boolean;
            artworkFlagged?: boolean;
        };
        email: {
            commissionRequests: boolean;
            payoutUpdates: boolean;
            systemUpdates: boolean;
            messages?: boolean;
            artworkSales?: boolean;
            artworkFlagged?: boolean;
        };
    };
    createdAt: string;
    updatedAt: string;
}

export interface UpdateNotificationPreferencesRequest {
    preferences: {
        inApp: {
            commissionRequests: boolean;
            payoutUpdates: boolean;
            systemUpdates: boolean;
            messages?: boolean;
            artworkSales?: boolean;
            artworkFlagged?: boolean;
        };
        email: {
            commissionRequests: boolean;
            payoutUpdates: boolean;
            systemUpdates: boolean;
            messages?: boolean;
            artworkSales?: boolean;
            artworkFlagged?: boolean;
        };
    };
}

export interface LuciPreferences {
    id: string;
    userId: string;
    sassinessLevel: 'minimal' | 'general' | 'max';
    createdAt: string;
    updatedAt: string;
}

export interface UpdateLuciPreferencesRequest {
    sassinessLevel: 'minimal' | 'general' | 'max';
}
