/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/api/admin";
import type { Artwork, Report } from "@/api/admin/types";
import StatsGrid from "@/components/composed/stats/stats-grid";
import type { StatsGridItem } from "@/components/composed/stats/stats-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader } from "@/components/ui/loaders";
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    FileText,
    Flag,
    RefreshCw,
    XCircle
} from "lucide-react";
import { format } from "date-fns";
import Image from "next/image";
import { toast } from "sonner";
import ReportDetailsModal from "./report-details-modal";

interface ArtworkReportsPageProps {
    artworkId: string;
}

type ReportStatus = "pending" | "resolved" | "dismissed";

const STATUS_FILTERS: { label: string; value: "all" | ReportStatus }[] = [
    { label: "All statuses", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Resolved", value: "resolved" },
    { label: "Dismissed", value: "dismissed" }
];

export default function ArtworkReportsPage({ artworkId }: ArtworkReportsPageProps) {
    const router = useRouter();
    const [artwork, setArtwork] = useState<Artwork | null>(null);
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const pageSize = 10;

    const fetchArtwork = useCallback(async () => {
        try {
            const response = await adminApi.getArtworkById(artworkId);
            const payload = (response as any).data?.data || (response as any).data;
            if (response.success && payload) {
                setArtwork(payload as Artwork);
            }
        } catch (err) {
            console.error("Error loading artwork", err);
            setError("Unable to load artwork details");
        }
    }, [artworkId]);

    const fetchReports = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await adminApi.listReports({
                artworkId,
                page,
                limit: pageSize,
                status: statusFilter === "all" ? undefined : statusFilter
            });
            const payload = (response as any).data;
            if (payload) {
                setReports(payload.items ?? []);
                setTotalPages(payload.totalPages ?? 1);
            }
        } catch (err) {
            console.error("Error loading reports", err);
            setError("Unable to load reports for this artwork");
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, [artworkId, page, statusFilter]);

    useEffect(() => {
        fetchArtwork();
    }, [fetchArtwork]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchReports();
    };

    const handleStatusChange = async (reportId: string, nextStatus: ReportStatus) => {
        try {
            await adminApi.updateReportStatus(reportId, nextStatus);
            toast.success(`Report marked as ${nextStatus}`);
            fetchReports();
        } catch (err) {
            console.error("Error updating report status", err);
            toast.error("Failed to update report status");
        }
    };

    const openReportDetails = (reportId: string) => {
        setSelectedReportId(reportId);
        setIsModalOpen(true);
    };

    const stats = useMemo<StatsGridItem[]>(() => {
        const total = reports.length;
        const pending = reports.filter((r) => r.status === "pending").length;
        const resolved = reports.filter((r) => r.status === "resolved").length;
        const dismissed = reports.filter((r) => r.status === "dismissed").length;

        return [
            {
                id: "total",
                label: "Total Reports",
                value: total.toLocaleString(),
                sublabel: "Across all statuses",
                icon: <FileText className="h-4 w-4" />
            },
            {
                id: "pending",
                label: "Pending",
                value: pending.toLocaleString(),
                sublabel: "Awaiting action",
                icon: <AlertCircle className="h-4 w-4" />
            },
            {
                id: "resolved",
                label: "Resolved",
                value: resolved.toLocaleString(),
                sublabel: "Completed reviews",
                icon: <CheckCircle2 className="h-4 w-4" />
            },
            {
                id: "dismissed",
                label: "Dismissed",
                value: dismissed.toLocaleString(),
                sublabel: "No action needed",
                icon: <XCircle className="h-4 w-4" />
            }
        ];
    }, [reports]);

    const getStatusBadge = (status: ReportStatus) => {
        switch (status) {
            case "pending":
                return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
            case "resolved":
                return <Badge className="bg-green-100 text-green-800">Resolved</Badge>;
            case "dismissed":
                return <Badge className="bg-gray-100 text-gray-800">Dismissed</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            className="h-10 px-3"
                            onClick={() => router.back()}
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back
                        </Button>
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900">Artwork Reports</h1>
                            <p className="text-sm text-muted-foreground">
                                Review all user reports submitted for this artwork
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        onClick={handleRefresh}
                        disabled={loading || isRefreshing}
                    >
                        <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                </div>

                {error && (
                    <Card>
                        <CardContent className="flex items-center gap-3 py-6 text-red-600">
                            <AlertCircle className="h-5 w-5" />
                            <div>
                                <p className="font-medium">Something went wrong</p>
                                <p className="text-sm text-muted-foreground">{error}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {artwork && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Flag className="h-5 w-5" />
                                Reported Artwork
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col md:flex-row gap-6">
                            <div className="relative w-full md:w-64 h-48 bg-muted rounded-lg overflow-hidden">
                                {artwork.assets && artwork.assets.length > 0 ? (
                                    <Image
                                        src={artwork.assets[artwork.primaryAssetIndex || 0]?.url || artwork.assets[0]?.url}
                                        alt={artwork.title}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <Flag className="h-10 w-10" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 space-y-3">
                                <div>
                                    <p className="text-xs text-muted-foreground">Title</p>
                                    <p className="text-lg font-semibold">{artwork.title}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Artist</p>
                                        <p className="font-medium">
                                            {artwork.artist?.username || artwork.artist?.email || "Unknown"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Status</p>
                                        <Badge variant="default" className="mt-1 capitalize">
                                        {artwork.status}
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Views</p>
                                        <p className="font-medium">{artwork.viewsCount?.toLocaleString() ?? 0}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Saves</p>
                                        <p className="font-medium">{artwork.savesCount?.toLocaleString() ?? 0}</p>
                                    </div>
                                </div>
                                {artwork.description && (
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Description</p>
                                        <p className="text-sm text-muted-foreground line-clamp-3">
                                            {artwork.description}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <StatsGrid items={stats} />

                <Card>
                    <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <CardTitle className="text-lg font-semibold">Reports</CardTitle>
                        <div className="flex items-center gap-2">
                            {STATUS_FILTERS.map((item) => (
                                <Button
                                    key={item.value}
                                    size="sm"
                                    variant={statusFilter === item.value ? "primary" : "outline"}
                                    onClick={() => {
                                        setStatusFilter(item.value);
                                        setPage(1);
                                    }}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {loading ? (
                            <div className="py-12 flex items-center justify-center">
                                <Loader />
                            </div>
                        ) : reports.length === 0 ? (
                            <div className="py-12 text-center text-muted-foreground">
                                <p>No reports found for this artwork.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reports.map((report) => (
                                    <Card key={report.id} className="border-muted">
                                        <CardContent className="pt-6 space-y-4">
                                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="destructive" className="capitalize">
                                                            {report.reason.replace("_", " ")}
                                                        </Badge>
                                                        {getStatusBadge(report.status)}
                                                    </div>
                                                    <p className="mt-2 text-sm text-muted-foreground">
                                                        Reported on {format(new Date(report.createdAt), "PPPp")}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {report.status !== "resolved" && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleStatusChange(report.id, "resolved")}
                                                        >
                                                            <CheckCircle2 className="h-4 w-4 mr-2" />
                                                            Resolve
                                                        </Button>
                                                    )}
                                                    {report.status !== "dismissed" && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleStatusChange(report.id, "dismissed")}
                                                        >
                                                            <XCircle className="h-4 w-4 mr-2" />
                                                            Dismiss
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        onClick={() => openReportDetails(report.id)}
                                                    >
                                                        View Details
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {/* <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <User className="h-3 w-3" />
                                                        Reporter
                                                    </p>
                                                    <p className="font-medium">
                                                        {report.reporter?.username || report.reporter?.email || "Unknown"}
                                                    </p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Mail className="h-3 w-3" />
                                                        Contact
                                                    </p>
                                                    <p className="font-medium">{report.reporter?.email || "—"}</p>
                                                </div> */}
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        Last Updated
                                                    </p>
                                                    <p className="font-medium">
                                                        {format(new Date(report.updatedAt), "PPPp")}
                                                    </p>
                                                </div>
                                            </div>
                                            {report.description && (
                                                <div className="space-y-1">
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        Details
                                                    </p>
                                                    <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-md">
                                                        {report.description}
                                                    </p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}

                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between pt-2">
                                        <p className="text-sm text-muted-foreground">
                                            Page {page} of {totalPages}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                                disabled={page === 1}
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                                                disabled={page === totalPages}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <ReportDetailsModal
                reportId={selectedReportId}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
}


