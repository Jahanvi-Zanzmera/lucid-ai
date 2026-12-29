"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { adminApi } from "@/api/admin";
import { LicenseAssignmentStats } from "@/api/admin/types";
import {
    TrendingUp,
    DollarSign,
    CheckCircle,
    XCircle,
    RefreshCw,
    BarChart3,
    PieChart,
    Activity,
    FileText
} from "lucide-react";

export default function LicenseAssignmentStatsComponent() {
    const [stats, setStats] = useState<LicenseAssignmentStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await adminApi.getLicenseAssignmentStats();
            if (response.success) {
                setStats(response.data);
            } else {
                setError("Failed to fetch license assignment statistics");
            }
        } catch (err) {
            setError("An error occurred while fetching statistics");
            console.error("Error fetching license assignment stats:", err);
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
                    <span>Loading assignment statistics...</span>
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
                <p className="text-muted-foreground">No assignment statistics available</p>
            </div>
        );
    }

    const totalAssignments = stats.totalAssignments;
    const activePercentage = totalAssignments > 0 ? (stats.activeAssignments / totalAssignments) * 100 : 0;
    const revokedPercentage = totalAssignments > 0 ? (stats.revokedAssignments / totalAssignments) * 100 : 0;
    const refundedPercentage = totalAssignments > 0 ? (stats.refundedAssignments / totalAssignments) * 100 : 0;

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalAssignments.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            All license assignments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.activeAssignments.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            {activePercentage.toFixed(1)}% of total
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            From all assignments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Revoked Assignments</CardTitle>
                        <XCircle className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{stats.revokedAssignments.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            {revokedPercentage.toFixed(1)}% of total
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Assignment Type Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <PieChart className="h-5 w-5" />
                            Assignment Types
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">Personal</Badge>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.personalAssignments.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalAssignments > 0 ? ((stats.personalAssignments / totalAssignments) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="default">Commercial</Badge>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.commercialAssignments.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalAssignments > 0 ? ((stats.commercialAssignments / totalAssignments) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Badge variant="destructive">Exclusive</Badge>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.exclusiveAssignments.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {totalAssignments > 0 ? ((stats.exclusiveAssignments / totalAssignments) * 100).toFixed(1) : 0}%
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Assignment Status
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-sm">Active</span>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.activeAssignments.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {activePercentage.toFixed(1)}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                <span className="text-sm">Revoked</span>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.revokedAssignments.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {revokedPercentage.toFixed(1)}%
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                <span className="text-sm">Refunded</span>
                            </div>
                            <div className="text-right">
                                <div className="font-semibold">{stats.refundedAssignments.toLocaleString()}</div>
                                <div className="text-sm text-muted-foreground">
                                    {refundedPercentage.toFixed(1)}%
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Revenue Analysis */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Revenue Analysis
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">
                                ${stats.totalRevenue.toLocaleString()}
                            </div>
                            <div className="text-sm text-muted-foreground">Total Revenue</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold">
                                {totalAssignments > 0 ? (stats.totalRevenue / totalAssignments).toFixed(2) : 0}
                            </div>
                            <div className="text-sm text-muted-foreground">Average per Assignment</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold">
                                {stats.activeAssignments > 0 ? (stats.totalRevenue / stats.activeAssignments).toFixed(2) : 0}
                            </div>
                            <div className="text-sm text-muted-foreground">Revenue per Active Assignment</div>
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
                            Export Assignment Report
                        </button>
                        <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90">
                            View Detailed Analytics
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
