"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Notification } from "@/api/user/types";
import { useMarkNotificationAsRead } from "@/hooks/use-notifications";
import { useAuth } from "@/store/providers/auth-provider";
import { Palette, DollarSign, Bell, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationDropdownProps {
    notifications: Notification[];
    unreadCount: number;
}

const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
        case "sale":
            return <Palette className="h-4 w-4 text-tangerine" />;
        case "payout":
            return <DollarSign className="h-4 w-4 text-green-600" />;
        case "system":
            return <Bell className="h-4 w-4 text-night-sky" />;
        case "flagged":
            return <AlertTriangle className="h-4 w-4 text-red-600" />;
        default:
            return <Bell className="h-4 w-4" />;
    }
};

const formatTime = (timestamp: string) => {
    try {
        return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
        return timestamp;
    }
};

export default function NotificationDropdown({ notifications, unreadCount }: NotificationDropdownProps) {
    const router = useRouter();
    const { currentUser } = useAuth();
    const markAsRead = useMarkNotificationAsRead();

    const handleNotificationClick = (notification: Notification) => {
        if (!notification.read && notification.id) {
            markAsRead.mutate(notification.id);
        }
        // Navigate based on notification type
        if (notification.type === "sale") {
            router.push("/buyer/purchases/history");
        } else if (notification.type === "payout") {
            router.push("/artist/earnings");
        }
    };

    const recentNotifications = notifications.slice(0, 5);

    return (
        <div className="w-80 max-h-[500px] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold text-night-sky">Notifications</h3>
                {unreadCount > 0 && (
                    <span className="text-xs text-muted-foreground">
                        {unreadCount} unread
                    </span>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                {recentNotifications.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                        <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No notifications</p>
                    </div>
                ) : (
                    <div className="divide-y">
                        {recentNotifications.map((notification) => (
                            <button
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className={cn(
                                    "w-full p-4 text-left hover:bg-gray-50 transition-colors",
                                    !notification.read && "bg-blue-50/50"
                                )}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5">
                                        {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={cn(
                                            "text-sm",
                                            !notification.read ? "font-semibold text-night-sky" : "text-gray-700"
                                        )}>
                                            {notification.message}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {formatTime(notification.createdAt)}
                                        </p>
                                    </div>
                                    {!notification.read && (
                                        <div className="h-2 w-2 rounded-full bg-tangerine mt-2 flex-shrink-0" />
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="p-4 border-t">
                <Link
                    href={currentUser?.role === "artist" ? "/artist/profile/notifications" : "/buyer/profile/notifications"}
                    className="text-sm text-night-sky hover:underline font-medium block text-center"
                >
                    View All Notifications
                </Link>
            </div>
        </div>
    );
}

