"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { adminApi } from "@/api/admin";
import { LicenseConfigStats } from "@/api/admin/types";
import {
    TrendingUp,
    DollarSign,
    Shield,
    CheckCircle,
    XCircle,
    RefreshCw,
    BarChart3,
    PieChart,
    Activity
} from "lucide-react";

export default function LicenseStatsComponent() {
    const [stats, setStats] = useState<LicenseConfigStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await adminApi.getLicenseConfigStats();
            if (response.success) {
                setStats(response.data);
            } else {
                setError("Failed to fetch license configuration statistics");
            }
        } catch (err) {
            setError("An error occurred while fetching statistics");
            console.error("Error fetching license configuration stats:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="flex items-center space-x-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Loading configuration statistics...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                        onClick={fetchStats}
                        className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-muted-foreground">No configuration statistics available</p>
            </div>
        );
    }

    const totalConfigurations = stats.totalConfigurations;
    const activePercentage = totalConfigurations > 0 ? (stats.activeConfigurations / totalConfigurations) * 100 : 0;

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Configurations</CardTitle>
                        <Shield className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalConfigurations.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            All license configurations
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Configurations</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.activeConfigurations.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            {activePercentage.toFixed(1)}% of total
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Personal Configurations</CardTitle>
                        <Shield className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{stats.personalConfigurations.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            Personal use licenses
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Commercial Configurations</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.commercialConfigurations.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            Commercial licenses
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* License Type Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <PieChart className="h-5 w-5" />
                            Template Types
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">Personal</Badge>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.personalConfigurations.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalConfigurations > 0 ? ((stats.personalConfigurations / totalConfigurations) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="default">Commercial</Badge>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.commercialConfigurations.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalConfigurations > 0 ? ((stats.commercialConfigurations / totalConfigurations) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="destructive">Exclusive</Badge>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.exclusiveConfigurations.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalConfigurations > 0 ? ((stats.exclusiveConfigurations / totalConfigurations) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Template Status
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-sm">Active</span>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.activeConfigurations.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {activePercentage.toFixed(1)}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                                <span className="text-sm">Inactive</span>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{(stats.totalConfigurations - stats.activeConfigurations).toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalConfigurations > 0 ? (((stats.totalConfigurations - stats.activeConfigurations) / totalConfigurations) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Template Usage Analysis */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Template Usage Analysis
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-primary">
                                {stats.totalConfigurations.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Total Configurations</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold">
                                {totalConfigurations > 0 ? (stats.activeConfigurations / totalConfigurations * 100).toFixed(1) : 0}%
                            </div>
                            <div className="text-sm text-muted-foreground">Active Rate</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold">
                                {stats.commercialConfigurations > 0 ? (stats.commercialConfigurations / stats.totalConfigurations * 100).toFixed(1) : 0}%
                            </div>
                            <div className="text-sm text-muted-foreground">Commercial Rate</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        Quick Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={fetchStats}
                            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90 flex items-center gap-2"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh Statistics
                        </button>
                        <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90">
                            Export Template Report
                        </button>
                        <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90">
                            View Template Analytics
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
