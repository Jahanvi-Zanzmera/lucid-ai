import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "@/api/user";
import { NotificationFilters } from "@/api/user/types";

export function useNotifications(filters?: NotificationFilters, enabled: boolean = true) {
    return useQuery({
        queryKey: ["notifications", filters],
        queryFn: async () => {
            const response = await userApi.getNotifications(filters);
            return response.data;
        },
        enabled, // Only fetch when enabled is true
        // refetchInterval: 30000, // Poll every 30 seconds
    });
}

export function useMarkNotificationAsRead() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (notificationId: string) => {
            const response = await userApi.markNotificationAsRead(notificationId);
            return response.data;
        },
        onSuccess: () => {
            // Invalidate notifications query to refetch
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        },
    });
}

export function useMarkAllNotificationsAsRead() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const response = await userApi.markAllNotificationsAsRead();
            return response.data;
        },
        onSuccess: () => {
            // Invalidate notifications query to refetch
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        },
    });
}

