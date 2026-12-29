"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Users,
    Image as ImageIcon,
    TrendingUp,
    TrendingDown,
    Eye,
    Heart,
    BarChart3,
    Download,
    AlertCircle,
    Star,
    ShoppingCart,
    Percent,
    Activity,
    Target
} from "lucide-react";
import { useAnalytics } from "@/modules/admin/hooks/use-analytics";
import { format } from "date-fns";
import { Loader } from "@/components/ui/loaders";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import type { PieLabelRenderProps } from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export default function AnalyticsPage() {
    const [period, setPeriod] = useState<string>("30d");
    const { data, loading, error } = useAnalytics({ period, limit: 10 });

    // Prepare chart data
    const userGrowthChartData = useMemo(() => {
        if (!data?.userGrowth) return [];
        return data.userGrowth.map((item) => ({
            date: format(new Date(item._id.year, item._id.month - 1, item._id.day), "MMM dd"),
            total: item.count,
            artists: item.artists,
            buyers: item.buyers
        }));
    }, [data]);

    const artworkPerformanceChartData = useMemo(() => {
        if (!data?.artworkPerformance) return [];
        return data.artworkPerformance.map((item) => ({
            date: format(new Date(item._id.year, item._id.month - 1, item._id.day), "MMM dd"),
            total: item.count,
            published: item.published,
            views: item.totalViews,
            saves: item.totalSaves
        }));
    }, [data]);

    const topArtworksChartData = useMemo(() => {
        if (!data?.topArtworks) return [];
        return data.topArtworks.slice(0, 10).map((artwork) => ({
            name: artwork.title.length > 20 ? artwork.title.substring(0, 20) + '...' : artwork.title,
            views: artwork.viewsCount,
            saves: artwork.savesCount
        }));
    }, [data]);

    const topArtistsChartData = useMemo(() => {
        if (!data?.topArtists) return [];
        return data.topArtists.slice(0, 10).map((artist) => ({
            name: artist.username,
            artworks: artist.artworkCount,
            views: artist.totalViews,
            saves: artist.totalSaves
        }));
    }, [data]);

    const categoryPieData = useMemo(() => {
        if (!data?.categoryAnalytics) return [];
        return data.categoryAnalytics.map((cat) => ({
            name: cat._id,
            value: cat.count
        }));
    }, [data]);

    const reportStatusPieData = useMemo(() => {
        if (!data?.reportAnalytics?.byStatus) return [];
        return Object.entries(data.reportAnalytics.byStatus).map(([key, value]) => ({
            name: key.charAt(0).toUpperCase() + key.slice(1),
            value: value as number
        }));
    }, [data]);

    // Calculate metrics
    const totalUserGrowth = useMemo(() => {
        if (!userGrowthChartData.length) return 0;
        return userGrowthChartData.reduce((sum, item) => sum + item.total, 0);
    }, [userGrowthChartData]);

    const avgDailyUsers = useMemo(() => {
        if (!userGrowthChartData.length) return 0;
        return Math.round(totalUserGrowth / userGrowthChartData.length);
    }, [userGrowthChartData, totalUserGrowth]);

    const publishRate = useMemo(() => {
        if (!data?.overview) return 0;
        return data.overview.totalArtworks > 0
            ? Math.round((data.overview.publishedArtworks / data.overview.totalArtworks) * 100)
            : 0;
    }, [data]);

    const saveToViewRatio = useMemo(() => {
        if (!data?.engagement?.artwork) return 0;
        return data.engagement.artwork.totalViews > 0
            ? ((data.engagement.artwork.totalSaves / data.engagement.artwork.totalViews) * 100).toFixed(2)
            : 0;
    }, [data]);

    const cartConversionRate = useMemo(() => {
        if (!data?.engagement) return 0;
        const totalFavorites = data.engagement.lightbox.totalFavorites;
        return totalFavorites > 0
            ? ((data.engagement.cart.totalCartItems / totalFavorites) * 100).toFixed(2)
            : 0;
    }, [data]);

    // Show total users excluding admins (admins counted in API totalUsers)
    const adjustedTotalUsers = useMemo(() => {
        const total = data?.overview.totalUsers ?? 0;
        const artists = data?.overview.totalArtists ?? 0;
        const buyers = data?.overview.totalBuyers ?? 0;
        const adminCount = Math.max(total - (artists + buyers), 0);
        return Math.max(total - adminCount, 0);
    }, [data]);

    // Advanced Metrics - Growth Calculations
    const userGrowthPercentage = useMemo(() => {
        if (!userGrowthChartData.length || userGrowthChartData.length < 2) return 0;
        const recent = userGrowthChartData.slice(-7);
        const previous = userGrowthChartData.slice(-14, -7);
        if (previous.length === 0) return 0;
        const recentAvg = recent.reduce((sum, item) => sum + item.total, 0) / recent.length;
        const previousAvg = previous.reduce((sum, item) => sum + item.total, 0) / previous.length;
        return previousAvg > 0 ? (((recentAvg - previousAvg) / previousAvg) * 100).toFixed(1) : 0;
    }, [userGrowthChartData]);

    const artworkGrowthPercentage = useMemo(() => {
        if (!artworkPerformanceChartData.length || artworkPerformanceChartData.length < 2) return 0;
        const recent = artworkPerformanceChartData.slice(-7);
        const previous = artworkPerformanceChartData.slice(-14, -7);
        if (previous.length === 0) return 0;
        const recentAvg = recent.reduce((sum, item) => sum + item.total, 0) / recent.length;
        const previousAvg = previous.reduce((sum, item) => sum + item.total, 0) / previous.length;
        return previousAvg > 0 ? (((recentAvg - previousAvg) / previousAvg) * 100).toFixed(1) : 0;
    }, [artworkPerformanceChartData]);

    const engagementGrowthPercentage = useMemo(() => {
        if (!artworkPerformanceChartData.length || artworkPerformanceChartData.length < 2) return 0;
        const recent = artworkPerformanceChartData.slice(-7);
        const previous = artworkPerformanceChartData.slice(-14, -7);
        if (previous.length === 0) return 0;
        const recentAvg = recent.reduce((sum, item) => sum + item.views, 0) / recent.length;
        const previousAvg = previous.reduce((sum, item) => sum + item.views, 0) / previous.length;
        return previousAvg > 0 ? (((recentAvg - previousAvg) / previousAvg) * 100).toFixed(1) : 0;
    }, [artworkPerformanceChartData]);

    // Conversion Funnel Data
    const conversionFunnelData = useMemo(() => {
        if (!data?.engagement) return [];
        return [
            { name: 'Views', value: data.engagement.artwork.totalViews, color: '#8884d8' },
            { name: 'Saves', value: data.engagement.artwork.totalSaves, color: '#82ca9d' },
            { name: 'Favorites', value: data.engagement.lightbox.totalFavorites, color: '#ffc658' },
            { name: 'Cart Items', value: data.engagement.cart.totalCartItems, color: '#ff8042' }
        ];
    }, [data]);

    // Peak Performance Period
    const peakPerformancePeriod = useMemo(() => {
        if (!artworkPerformanceChartData.length) return null;
        const peak = artworkPerformanceChartData.reduce((max, item) =>
            (item.views + item.saves) > (max.views + max.saves) ? item : max
        );
        return peak;
    }, [artworkPerformanceChartData]);

    // Average Engagement per Artwork
    const avgEngagementPerArtwork = useMemo(() => {
        if (!data?.overview || !data?.engagement) return { views: 0, saves: 0 };
        const totalArtworks = data.overview.publishedArtworks || 1;
        return {
            views: Math.round(data.engagement.artwork.totalViews / totalArtworks),
            saves: Math.round(data.engagement.artwork.totalSaves / totalArtworks)
        };
    }, [data]);

    // User Retention Estimate (Active users with favorites/cart)
    const activeUserRate = useMemo(() => {
        if (!data?.overview || !data?.engagement) return 0;
        const activeUsers = data.engagement.lightbox.uniqueUsers + data.engagement.cart.uniqueUsers;
        return data.overview.totalUsers > 0
            ? ((activeUsers / data.overview.totalUsers) * 100).toFixed(1)
            : 0;
    }, [data]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600">Error loading analytics: {error}</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Analytics & Reporting</h1>
                        <p className="text-gray-600 mt-2">Comprehensive insights into your platform</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Select value={period} onValueChange={setPeriod}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select period" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 days</SelectItem>
                                <SelectItem value="30d">Last 30 days</SelectItem>
                                <SelectItem value="90d">Last 90 days</SelectItem>
                                <SelectItem value="1y">Last year</SelectItem>
                                <SelectItem value="all">All time</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline" onClick={() => window.print()}>
                            <Download className="h-4 w-4 mr-2" />
                            Export Report
                        </Button>
                    </div>
                </div>

                {/* Advanced Metrics Section */}
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-blue-600" />
                            Growth Metrics (Week over Week)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 bg-paper rounded-lg border">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">User Growth</span>
                                    {Number(userGrowthPercentage) >= 0 ? (
                                        <TrendingUp className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-red-500" />
                                    )}
                                </div>
                                <div className={`text-2xl font-bold mt-2 ${Number(userGrowthPercentage) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {userGrowthPercentage}%
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">vs previous week</p>
                            </div>
                            <div className="p-4 bg-paper rounded-lg border">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Artwork Growth</span>
                                    {Number(artworkGrowthPercentage) >= 0 ? (
                                        <TrendingUp className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-red-500" />
                                    )}
                                </div>
                                <div className={`text-2xl font-bold mt-2 ${Number(artworkGrowthPercentage) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {artworkGrowthPercentage}%
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">vs previous week</p>
                            </div>
                            <div className="p-4 bg-paper rounded-lg border">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Engagement Growth</span>
                                    {Number(engagementGrowthPercentage) >= 0 ? (
                                        <TrendingUp className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-red-500" />
                                    )}
                                </div>
                                <div className={`text-2xl font-bold mt-2 ${Number(engagementGrowthPercentage) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {engagementGrowthPercentage}%
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">vs previous week</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{adjustedTotalUsers.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {data.overview.totalArtists} artists • {data.overview.totalBuyers} buyers
                            </p>
                            {userGrowthChartData.length > 0 && (
                                <div className="flex items-center mt-2 text-xs">
                                    <Activity className="h-3 w-3 mr-1 text-green-500" />
                                    <span className="text-green-600">{avgDailyUsers} avg daily</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Artworks</CardTitle>
                            <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{data.overview.totalArtworks.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {data.overview.publishedArtworks} published
                            </p>
                            <div className="flex items-center mt-2 text-xs">
                                <Percent className="h-3 w-3 mr-1 text-blue-500" />
                                <span className="text-blue-600">{publishRate}% publish rate</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
                            <Target className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{saveToViewRatio}%</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Save to view ratio
                            </p>
                            <div className="flex items-center mt-2 text-xs">
                                <Heart className="h-3 w-3 mr-1 text-red-500" />
                                <span className="text-red-600">{data.engagement.artwork.totalSaves.toLocaleString()} total saves</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Cart Conversion</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{cartConversionRate}%</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Favorites to cart
                            </p>
                            <div className="flex items-center mt-2 text-xs">
                                <ShoppingCart className="h-3 w-3 mr-1 text-green-500" />
                                <span className="text-green-600">{data.engagement.cart.totalCartItems} items in carts</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Section */}
                <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="users">Users</TabsTrigger>
                        <TabsTrigger value="artworks">Artworks</TabsTrigger>
                        <TabsTrigger value="engagement">Engagement</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        {/* User Growth Chart */}
                        {userGrowthChartData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <TrendingUp className="h-5 w-5" />
                                        User Growth Over Time
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={350}>
                                        <AreaChart data={userGrowthChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Area type="monotone" dataKey="total" stackId="1" stroke="#8884d8" fill="#8884d8" name="Total Users" />
                                            <Area type="monotone" dataKey="artists" stackId="2" stroke="#82ca9d" fill="#82ca9d" name="Artists" />
                                            <Area type="monotone" dataKey="buyers" stackId="2" stroke="#ffc658" fill="#ffc658" name="Buyers" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {/* Artwork Performance Chart */}
                        {artworkPerformanceChartData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5" />
                                        Artwork Performance Over Time
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={350}>
                                        <LineChart data={artworkPerformanceChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis yAxisId="left" />
                                            <YAxis yAxisId="right" orientation="right" />
                                            <Tooltip />
                                            <Legend />
                                            <Line yAxisId="left" type="monotone" dataKey="total" stroke="#8884d8" name="Total Artworks" />
                                            <Line yAxisId="left" type="monotone" dataKey="published" stroke="#82ca9d" name="Published" />
                                            <Line yAxisId="right" type="monotone" dataKey="views" stroke="#ffc658" name="Views" />
                                            <Line yAxisId="right" type="monotone" dataKey="saves" stroke="#ff8042" name="Saves" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {/* Category Distribution */}
                        {categoryPieData.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <BarChart3 className="h-5 w-5" />
                                            Category Distribution
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={categoryPieData}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={(props: PieLabelRenderProps) => {
                                                        const name = props.name || '';
                                                        const percent = props.percent || 0;
                                                        return `${name} ${(percent * 100).toFixed(0)}%`;
                                                    }}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                >
                                                    {categoryPieData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <AlertCircle className="h-5 w-5" />
                                            Report Status Distribution
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={reportStatusPieData}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={(props: PieLabelRenderProps) => {
                                                        const name = props.name || '';
                                                        const percent = props.percent || 0;
                                                        return `${name} ${(percent * 100).toFixed(0)}%`;
                                                    }}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                >
                                                    {reportStatusPieData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="users" className="space-y-6">
                        {userGrowthChartData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>User Growth Trends</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <AreaChart data={userGrowthChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Area type="monotone" dataKey="total" stroke="#8884d8" fill="#8884d8" name="Total Users" />
                                            <Area type="monotone" dataKey="artists" stroke="#82ca9d" fill="#82ca9d" name="Artists" />
                                            <Area type="monotone" dataKey="buyers" stroke="#ffc658" fill="#ffc658" name="Buyers" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {/* Top Artists Chart */}
                        {topArtistsChartData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Artists by Artwork Count</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <BarChart data={topArtistsChartData} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis dataKey="name" type="category" width={150} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="artworks" fill="#8884d8" name="Artworks" />
                                            <Bar dataKey="views" fill="#82ca9d" name="Total Views" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="artworks" className="space-y-6">
                        {artworkPerformanceChartData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Artwork Performance Metrics</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <LineChart data={artworkPerformanceChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="date" />
                                            <YAxis yAxisId="left" />
                                            <YAxis yAxisId="right" orientation="right" />
                                            <Tooltip />
                                            <Legend />
                                            <Line yAxisId="left" type="monotone" dataKey="total" stroke="#8884d8" name="Total Artworks" />
                                            <Line yAxisId="left" type="monotone" dataKey="published" stroke="#82ca9d" name="Published" />
                                            <Line yAxisId="right" type="monotone" dataKey="views" stroke="#ffc658" name="Views" />
                                            <Line yAxisId="right" type="monotone" dataKey="saves" stroke="#ff8042" name="Saves" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}

                        {/* Top Artworks Chart */}
                        {topArtworksChartData.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Top Performing Artworks</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <BarChart data={topArtworksChartData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="views" fill="#8884d8" name="Views" />
                                            <Bar dataKey="saves" fill="#82ca9d" name="Saves" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="engagement" className="space-y-6">
                        {/* Advanced Engagement Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Avg Engagement/Artwork</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div>
                                            <div className="text-2xl font-bold text-blue-600">{avgEngagementPerArtwork.views}</div>
                                            <div className="text-xs text-muted-foreground">Avg Views</div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-red-600">{avgEngagementPerArtwork.saves}</div>
                                            <div className="text-xs text-muted-foreground">Avg Saves</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Active User Rate</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-green-600">{activeUserRate}%</div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Users with favorites or cart items
                                    </p>
                                </CardContent>
                            </Card>

                            {peakPerformancePeriod && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">Peak Performance</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-lg font-bold">{peakPerformancePeriod.date}</div>
                                        <div className="text-xs text-muted-foreground mt-2">
                                            {peakPerformancePeriod.views.toLocaleString()} views
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {peakPerformancePeriod.saves.toLocaleString()} saves
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Conversion Funnel */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5" />
                                    Conversion Funnel
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={conversionFunnelData} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis type="number" />
                                        <YAxis dataKey="name" type="category" width={100} />
                                        <Tooltip formatter={(value: number) => value.toLocaleString()} />
                                        <Bar dataKey="value" fill="#8884d8">
                                            {conversionFunnelData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {conversionFunnelData.map((item, index) => {
                                        const prevValue = index > 0 ? conversionFunnelData[index - 1].value : item.value;
                                        const conversionRate = prevValue > 0 ? ((item.value / prevValue) * 100).toFixed(1) : 100;
                                        return (
                                            <div key={item.name} className="text-center p-3 bg-muted rounded-lg">
                                                <div className="text-sm font-medium">{item.name}</div>
                                                <div className="text-lg font-bold mt-1">{item.value.toLocaleString()}</div>
                                                {index > 0 && (
                                                    <div className="text-xs text-muted-foreground mt-1">
                                                        {conversionRate}% conversion
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Engagement Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Engagement Overview
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                                        <Eye className="h-10 w-10 mx-auto mb-3 text-blue-600" />
                                        <div className="text-3xl font-bold text-blue-900">{data.engagement.artwork.totalViews.toLocaleString()}</div>
                                        <div className="text-sm text-blue-700 mt-1">Total Views</div>
                                        <div className="text-xs text-blue-600 mt-2">
                                            Avg: {Math.round(data.engagement.artwork.avgViews).toLocaleString()} per artwork
                                        </div>
                                    </div>
                                    <div className="text-center p-6 bg-gradient-to-br from-red-50 to-red-100 rounded-lg">
                                        <Heart className="h-10 w-10 mx-auto mb-3 text-red-600" />
                                        <div className="text-3xl font-bold text-red-900">{data.engagement.artwork.totalSaves.toLocaleString()}</div>
                                        <div className="text-sm text-red-700 mt-1">Total Saves</div>
                                        <div className="text-xs text-red-600 mt-2">
                                            Avg: {Math.round(data.engagement.artwork.avgSaves).toLocaleString()} per artwork
                                        </div>
                                    </div>
                                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                                        <ShoppingCart className="h-10 w-10 mx-auto mb-3 text-green-600" />
                                        <div className="text-3xl font-bold text-green-900">{data.engagement.cart.totalCartItems.toLocaleString()}</div>
                                        <div className="text-sm text-green-700 mt-1">Cart Items</div>
                                        <div className="text-xs text-green-600 mt-2">
                                            {data.engagement.cart.uniqueUsers} active users
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Category Performance */}
                        {data.categoryAnalytics.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Category Performance</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <BarChart data={data.categoryAnalytics} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis dataKey="_id" type="category" width={120} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="totalViews" fill="#8884d8" name="Total Views" />
                                            <Bar dataKey="totalSaves" fill="#82ca9d" name="Total Saves" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>

                {/* Detailed Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Artworks Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Star className="h-5 w-5" />
                                Top Performing Artworks
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {data.topArtworks.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">No artworks yet</p>
                                ) : (
                                    data.topArtworks.map((artwork, index) => (
                                        <div key={artwork.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-3 flex-1">
                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-medium truncate">{artwork.title}</h4>
                                                    <p className="text-xs text-muted-foreground truncate">
                                                        by {artwork.artist?.username || artwork.artist?.email || "Unknown"}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-center">
                                                    <div className="text-sm font-bold">{artwork.viewsCount.toLocaleString()}</div>
                                                    <div className="text-xs text-muted-foreground">Views</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm font-bold">{artwork.savesCount.toLocaleString()}</div>
                                                    <div className="text-xs text-muted-foreground">Saves</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Top Artists Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Top Artists
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {data.topArtists.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8">No artists yet</p>
                                ) : (
                                    data.topArtists.map((artist, index) => (
                                        <div key={artist.artistId} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-3 flex-1">
                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-medium truncate">{artist.username}</h4>
                                                    <p className="text-xs text-muted-foreground truncate">{artist.email}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-center">
                                                    <div className="text-sm font-bold">{artist.artworkCount}</div>
                                                    <div className="text-xs text-muted-foreground">Artworks</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm font-bold">{artist.totalViews.toLocaleString()}</div>
                                                    <div className="text-xs text-muted-foreground">Views</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-sm font-bold">{artist.totalSaves.toLocaleString()}</div>
                                                    <div className="text-xs text-muted-foreground">Saves</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
