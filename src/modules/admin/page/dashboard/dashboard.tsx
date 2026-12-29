/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui";
import {
    Users,
    FileText,
    TrendingUp,
    AlertCircle,
    CheckCircle,
    DollarSign,
    Eye,
    Download,
    Star
} from "lucide-react";
import { useStatistics } from "@/modules/admin/hooks/use-statistics";
import { useRecentActivity } from "@/modules/admin/hooks/use-recent-activity";
import { useAnalytics } from "@/modules/admin/hooks/use-analytics";
import { formatDistanceToNow, format, subDays } from "date-fns";
import { useMemo, useState } from "react";
import StatsGrid from "@/components/composed/stats/stats-grid";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";
import { Loader } from "@/components/ui/loaders";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import UserDetailsView from "@/modules/admin/page/users/user-details-view";
import { adminApi, UserDetails, RecentActivity } from "@/api/admin";
import { toast } from "sonner";

export default function Dashboard() {
    const { stats, loading, error } = useStatistics();
    const { activities: recentActivities, loading: activitiesLoading } = useRecentActivity({ limit: 10 });
    const { data: analyticsData } = useAnalytics({ period: "7d", limit: 5 });

    // User details dialog state
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const CHART_DAYS = 7;

    // Prepare mini chart data for dashboard
    const userGrowthMiniChart = useMemo(() => {
        if (!analyticsData?.userGrowth) return [];
        return analyticsData.userGrowth.slice(-CHART_DAYS).map((item) => ({
            date: format(new Date(item._id.year, item._id.month - 1, item._id.day), "MMM dd"),
            count: item.count
        }));
    }, [analyticsData]);

    const artworkPerformanceMiniChart = useMemo(() => {
        if (analyticsData?.artworkPerformance?.length) {
            return analyticsData.artworkPerformance.slice(-CHART_DAYS).map((item) => ({
                date: format(new Date(item._id.year, item._id.month - 1, item._id.day), "MMM dd"),
                views: item.totalViews || 0,
                saves: item.totalSaves || 0
            }));
        }
        return Array.from({ length: CHART_DAYS }).map((_, index) => {
            const date = subDays(new Date(), CHART_DAYS - index - 1);
            return {
                date: format(date, "MMM dd"),
                views: 0,
                saves: 0
            };
        });
    }, [analyticsData]);

    const hasArtworkPerformanceData = Boolean(analyticsData?.artworkPerformance?.length);

    const getActivityIcon = (type: string) => {
        switch (type) {
            case "application":
            case "artist_application":
                return <FileText className="h-4 w-4" />;
            case "purchase":
                return <DollarSign className="h-4 w-4" />;
            case "upload":
            case "artwork_upload":
                return <Download className="h-4 w-4" />;
            case "approval":
                return <CheckCircle className="h-4 w-4" />;
            case "user_registration":
                return <Users className="h-4 w-4" />;
            case "artwork_reported":
                return <AlertCircle className="h-4 w-4" />;
            default:
                return <AlertCircle className="h-4 w-4" />;
        }
    };

    const formatTimestamp = (timestamp: string) => {
        try {
            return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
        } catch {
            return timestamp;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending":
                return "text-yellow-600 bg-yellow-100";
            case "approved":
            case "completed":
                return "text-green-600 bg-green-100";
            case "rejected":
                return "text-red-600 bg-red-100";
            default:
                return "text-gray-600 bg-gray-100";
        }
    };

    const handleActivityClick = async (activity: RecentActivity) => {
        // Check if activity has a user with an ID
        if (!activity.user?.id) {
            toast.error("User information not available for this activity");
            return;
        }

        setIsDetailsOpen(true);
        setIsDetailsLoading(true);

        try {
            const response = await adminApi.getUserDetails(activity.user.id) as any;
            if (response.success && response.data) {
                setUserDetails(response.data);
            } else {
                toast.error("Failed to load user details");
            }
        } catch (error) {
            console.error('Error fetching user details:', error);
            toast.error("Failed to load user details");
        } finally {
            setIsDetailsLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader  />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600">Error loading statistics: {error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your platform.</p>
                </div>

                {/* Stats Grid */}
                {stats && (
                    <div className="mb-8">
                        <StatsGrid
                            items={[
                                {
                                    id: "total-users",
                                    label: "Total Users",
                                    value: stats.users.total.toLocaleString(),
                                    sublabel: `${stats.users.active} active`,
                                    icon: <Users className="h-4 w-4" />
                                },
                                {
                                    id: "active-artists",
                                    label: "Active Artists",
                                    value: stats.users.artists.toLocaleString(),
                                    sublabel: `${stats.users.buyers} buyers`,
                                    icon: <Star className="h-4 w-4" />
                                },
                                {
                                    id: "total-artworks",
                                    label: "Total Artworks",
                                    value: stats.artworks.total.toLocaleString(),
                                    sublabel: `${stats.artworks.published} published`,
                                    icon: <Download className="h-4 w-4" />
                                },
                                {
                                    id: "reports",
                                    label: "Reports",
                                    value: stats.reports.total.toLocaleString(),
                                    sublabel: `${stats.reports.pending} pending`,
                                    icon: <AlertCircle className="h-4 w-4" />
                                }
                            ]}
                        />
                    </div>
                )}

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {userGrowthMiniChart.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-medium">User Growth (Last 7 Days)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={200}>
                                    <AreaChart data={userGrowthMiniChart}>
                                        <defs>
                                            <linearGradient id="colorUserGrowth" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                        <YAxis tick={{ fontSize: 12 }} />
                                        <Tooltip />
                                        <Area type="monotone" dataKey="count" stroke="#8884d8" fillOpacity={1} fill="url(#colorUserGrowth)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">Engagement (Last 7 Days)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {hasArtworkPerformanceData ? (
                                <ResponsiveContainer width="100%" height={200}>
                                    <LineChart data={artworkPerformanceMiniChart}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                        <YAxis tick={{ fontSize: 12 }} />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="views" stroke="#8884d8" strokeWidth={2} dot={{ r: 3 }} />
                                        <Line type="monotone" dataKey="saves" stroke="#82ca9d" strokeWidth={2} dot={{ r: 3 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                                    Not enough engagement data yet.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Activity */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Eye className="h-5 w-5" />
                                    <span>Recent Activity</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {activitiesLoading ? (
                                    <div className="flex items-center justify-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                                    </div>
                                ) : recentActivities.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        No recent activity
                                    </div>
                                ) : (
                                    <>
                                        <div className="space-y-4">
                                            {recentActivities.map((activity) => (
                                                <div
                                                    key={activity.id}
                                                    onClick={() => handleActivityClick(activity)}
                                                    className="flex items-start space-x-3 p-3 rounded-lg transition-colors cursor-pointer hover:bg-gray-100 active:bg-gray-200"
                                                >
                                                    <div className="flex-shrink-0 mt-1">
                                                        {getActivityIcon(activity.type)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-sm font-medium text-gray-900">
                                                                {activity.user?.username || activity.user?.email || 'Unknown User'}
                                                            </p>
                                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                                                                {activity.status}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {activity.description}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {formatTimestamp(activity.timestamp || activity.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-4 pt-4 border-t">
                                            <Button variant="outline" className="w-full" asChild>
                                                <a href="/admin/analytics">View All Activity</a>
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quick Actions */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button className="w-full justify-start" variant="outline" asChild>
                                    <a href="/admin/users">
                                        <Users className="h-4 w-4 mr-2" />
                                        Manage Users
                                    </a>
                                </Button>
                                <Button className="w-full justify-start" variant="outline" asChild>
                                    <a href="/admin/analytics">
                                        <TrendingUp className="h-4 w-4 mr-2" />
                                        View Analytics
                                    </a>
                                </Button>
                                <Button className="w-full justify-start" variant="outline" asChild>
                                    <a href="/admin/artworks">
                                        <Download className="h-4 w-4 mr-2" />
                                        Manage Artworks
                                    </a>
                                </Button>
                                <Button className="w-full justify-start" variant="outline" asChild>
                                    <a href="/admin/reports">
                                        <AlertCircle className="h-4 w-4 mr-2" />
                                        Handle Reports
                                    </a>
                                </Button>
                            </CardContent>
                        </Card>

                    </div>
                </div>
            </div>

            {/* User Details Dialog */}
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                    </DialogHeader>
                    {isDetailsLoading ? (
                        <div className="flex items-center justify-center p-8">
                            <Loader />
                        </div>
                    ) : userDetails ? (
                        <UserDetailsView userDetails={userDetails} />
                    ) : (
                        <div className="p-8 text-center text-muted-foreground">
                            No details available
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
