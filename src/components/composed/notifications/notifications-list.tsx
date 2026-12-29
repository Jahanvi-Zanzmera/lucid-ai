"use client";

import { useState, useMemo } from "react";
import { formatDistanceToNow, format } from "date-fns";
import { Notification, NotificationType } from "@/api/user/types";
import { useNotifications, useMarkNotificationAsRead, useMarkAllNotificationsAsRead } from "@/hooks/use-notifications";
import { useAuth } from "@/store/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loaders";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, DollarSign, Bell, AlertTriangle, CheckCircle, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationsListProps {
    role?: "artist" | "buyer";
}

const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
        case "sale":
            return <Palette className="h-5 w-5 text-tangerine" />;
        case "payout":
            return <DollarSign className="h-5 w-5 text-green-600" />;
        case "system":
            return <Bell className="h-5 w-5 text-night-sky" />;
        case "flagged":
            return <AlertTriangle className="h-5 w-5 text-red-600" />;
        default:
            return <Bell className="h-5 w-5" />;
    }
};

const getTypeBadgeVariant = (type: NotificationType): "default" | "secondary" | "destructive" | "outline" => {
    switch (type) {
        case "system":
            return "default";
        case "sale":
            return "secondary";
        case "payout":
            return "outline";
        case "flagged":
            return "destructive";
        default:
            return "outline";
    }
};

const formatTime = (timestamp: string) => {
    try {
        return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
        return timestamp;
    }
};

const formatFullDate = (timestamp: string) => {
    try {
        return format(new Date(timestamp), "MMM dd, yyyy HH:mm");
    } catch {
        return timestamp;
    }
};

export default function NotificationsList({ role }: NotificationsListProps) {
    const { isAuthenticated } = useAuth();
    const [filterType, setFilterType] = useState<NotificationType | "all">("all");
    const [filterRead, setFilterRead] = useState<"all" | "read" | "unread">("all");
    const [page, setPage] = useState(1);
    const limit = 20;

    const filters = useMemo(() => {
        const f: { type?: NotificationType; read?: boolean; page?: number; limit?: number } = {
            page,
            limit,
        };
        if (filterType !== "all") {
            f.type = filterType;
        }
        if (filterRead !== "all") {
            f.read = filterRead === "read";
        }
        return f;
    }, [filterType, filterRead, page, limit]);

    const { data, isLoading, error } = useNotifications(filters, isAuthenticated);
    const markAsRead = useMarkNotificationAsRead();
    const markAllAsRead = useMarkAllNotificationsAsRead();

    const notifications = useMemo(() => data?.notifications || [], [data?.notifications]);
    const unreadCount = data?.unreadCount || 0;
    const pagination = data?.pagination;

    const handleMarkAsRead = (notificationId: string | undefined) => {
        if (!notificationId || notificationId === 'undefined' || notificationId === 'null') {
            console.error('Invalid notification ID:', notificationId);
            return;
        }
        markAsRead.mutate(notificationId);
    };

    const handleMarkAllAsRead = () => {
        markAllAsRead.mutate();
    };

    // Group notifications by date
    const groupedNotifications = useMemo(() => {
        const groups: { [key: string]: Notification[] } = {};
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const thisWeek = new Date(today);
        thisWeek.setDate(thisWeek.getDate() - 7);

        notifications.forEach((notification) => {
            const date = new Date(notification.createdAt);
            let groupKey: string;

            if (date >= today) {
                groupKey = "Today";
            } else if (date >= yesterday) {
                groupKey = "Yesterday";
            } else if (date >= thisWeek) {
                groupKey = "This Week";
            } else {
                groupKey = "Older";
            }

            if (!groups[groupKey]) {
                groups[groupKey] = [];
            }
            groups[groupKey].push(notification);
        });

        return groups;
    }, [notifications]);

    if (isLoading && notifications.length === 0) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center space-y-4">
                    <Loader  />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <Card className="border-destructive">
                <CardContent className="pt-6">
                    <div className="text-center py-8 space-y-3">
                        <AlertTriangle className="h-12 w-12 mx-auto text-destructive opacity-50" />
                        <p className="text-destructive font-medium">Error loading notifications</p>
                        <p className="text-sm text-muted-foreground">Please try again later</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-tangerine/10">
                            <Bell className="h-5 w-5 text-tangerine" />
                        </div>
                        <h2 className="text-3xl font-bold text-night-sky">Notifications</h2>
                    </div>
                    {unreadCount > 0 && (
                        <p className="text-sm text-muted-foreground ml-14">
                            {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
                        </p>
                    )}
                </div>
                {unreadCount > 0 && (
                    <Button
                        onClick={handleMarkAllAsRead}
                        disabled={markAllAsRead.isPending}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2 text-tangerine border-tangerine hover:bg-night-sky hover:text-white hover:border-night-sky transition-colors"
                    >
                        <CheckCheck className="h-4 w-4" />
                        {markAllAsRead.isPending ? "Marking..." : "Mark all as read"}
                    </Button>
                )}
            </div>

            <Separator />

            {/* Filters */}
            <div className="space-y-4">
                {/* <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Filter className="h-4 w-4" />
                    <span className="font-medium">Filter by type</span>
                </div> */}
                <Tabs value={filterType} onValueChange={(value) => setFilterType(value as NotificationType | "all")} className="w-full">
                    <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5 h-auto p-1 bg-muted/50">
                        <TabsTrigger value="all" className="data-[state=active]:bg-tangerine data-[state=active]:text-white">
                            All
                        </TabsTrigger>
                        <TabsTrigger value="sale" className="data-[state=active]:bg-tangerine data-[state=active]:text-white">
                            Sale
                        </TabsTrigger>
                        {role === "artist" && (
                            <TabsTrigger value="payout" className="data-[state=active]:bg-tangerine data-[state=active]:text-white">
                                Payout
                            </TabsTrigger>
                        )}
                        <TabsTrigger value="system" className="data-[state=active]:bg-tangerine data-[state=active]:text-white">
                            System
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground font-medium min-w-[80px]">Status:</span>
                    <div className="flex gap-2">
                        <Button
                            variant={filterRead === "all" ? "primary" : "outline"}
                            size="sm"
                            onClick={() => setFilterRead("all")}
                            className={cn(
                                filterRead === "all" && "bg-tangerine hover:bg-tangerine/90 text-white border-tangerine"
                            )}
                        >
                            All
                        </Button>
                        <Button
                            variant={filterRead === "unread" ? "primary" : "outline"}
                            size="sm"
                            onClick={() => setFilterRead("unread")}
                            className={cn(
                                filterRead === "unread" && "bg-tangerine hover:bg-tangerine/90 text-white border-tangerine"
                            )}
                        >
                            Unread
                        </Button>
                        <Button
                            variant={filterRead === "read" ? "primary" : "outline"}
                            size="sm"
                            onClick={() => setFilterRead("read")}
                            className={cn(
                                filterRead === "read" && "bg-tangerine hover:bg-tangerine/90 text-white border-tangerine"
                            )}
                        >
                            Read
                        </Button>
                    </div>
                </div>
            </div>

            <Separator />

            {/* Notifications List */}
            {notifications.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="pt-12 pb-12">
                        <div className="text-center space-y-4">
                            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                                <Bell className="h-8 w-8 text-muted-foreground opacity-50" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-lg font-semibold text-night-sky">No notifications found</p>
                                <p className="text-sm text-muted-foreground">
                                    {filterType !== "all" || filterRead !== "all"
                                        ? "Try adjusting your filters"
                                        : "You're all caught up!"}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-8">
                    {Object.entries(groupedNotifications).map(([groupName, groupNotifications]) => (
                        <div key={groupName} className="space-y-4">
                            <div className="flex items-center gap-3">
                                <h3 className="text-sm font-bold text-night-sky uppercase tracking-wider">
                                    {groupName}
                                </h3>
                                <Separator className="flex-1" />
                                <Badge variant="secondary" className="text-xs">
                                    {groupNotifications.length}
                                </Badge>
                            </div>
                            <div className="space-y-3">
                                {groupNotifications.map((notification) => (
                                    <Card
                                        key={notification.id}
                                        className={cn(
                                            "transition-all duration-200 hover:shadow-lg border-l-4",
                                            !notification.read
                                                ? "border-l-tangerine bg-tangerine/5 shadow-sm"
                                                : "border-l-transparent hover:border-l-muted-foreground/20"
                                        )}
                                    >
                                        <CardContent className="p-5">
                                            <div className="flex items-start gap-4">
                                                <div className={cn(
                                                    "mt-1 p-2 rounded-lg flex-shrink-0",
                                                    !notification.read ? "bg-tangerine/10" : "bg-muted"
                                                )}>
                                                    {getNotificationIcon(notification.type)}
                                                </div>
                                                <div className="flex-1 min-w-0 space-y-3">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <p
                                                            className={cn(
                                                                "text-base leading-relaxed",
                                                                !notification.read
                                                                    ? "font-semibold text-night-sky"
                                                                    : "text-gray-700"
                                                            )}
                                                        >
                                                            {notification.message}
                                                        </p>
                                                        <div className="flex items-center gap-2 flex-shrink-0">
                                                            <Badge
                                                                variant={getTypeBadgeVariant(notification.type)}
                                                                className="text-xs capitalize"
                                                            >
                                                                {notification.type}
                                                            </Badge>
                                                            {!notification.read && (
                                                                <div className="h-2 w-2 rounded-full bg-tangerine animate-pulse" />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-2 border-t">
                                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                            <span className="font-medium">{formatTime(notification.createdAt)}</span>
                                                            <span>•</span>
                                                            <span>{formatFullDate(notification.createdAt)}</span>
                                                        </div>
                                                        {!notification.read && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleMarkAsRead(notification.id)}
                                                                disabled={markAsRead.isPending}
                                                                className="text-xs h-7 hover:bg-tangerine/10 hover:text-tangerine"
                                                            >
                                                                <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
                                                                {markAsRead.isPending ? "Marking..." : "Mark as read"}
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
                <div className="pt-6 border-t">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing page <span className="font-semibold text-night-sky">{pagination.page}</span> of{" "}
                            <span className="font-semibold text-night-sky">{pagination.pages}</span>
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1 || isLoading}
                                className="hover:bg-tangerine hover:text-white hover:border-tangerine transition-colors"
                            >
                                Previous
                            </Button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                    let pageNum;
                                    if (pagination.pages <= 5) {
                                        pageNum = i + 1;
                                    } else if (page <= 3) {
                                        pageNum = i + 1;
                                    } else if (page >= pagination.pages - 2) {
                                        pageNum = pagination.pages - 4 + i;
                                    } else {
                                        pageNum = page - 2 + i;
                                    }
                                    return (
                                        <Button
                                            key={pageNum}
                                            variant={page === pageNum ? "primary" : "outline"}
                                            size="sm"
                                            onClick={() => setPage(pageNum)}
                                            disabled={isLoading}
                                            className={cn(
                                                page === pageNum && "bg-tangerine hover:bg-tangerine/90 text-white border-tangerine",
                                                "min-w-[2.5rem]"
                                            )}
                                        >
                                            {pageNum}
                                        </Button>
                                    );
                                })}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                                disabled={page === pagination.pages || isLoading}
                                className="hover:bg-tangerine hover:text-white hover:border-tangerine transition-colors"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

