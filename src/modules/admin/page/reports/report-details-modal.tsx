/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useCallback } from "react";
import { adminApi } from "@/api/admin";
import type { Report } from "@/api/admin/types";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import Image from "next/image";
import { format } from "date-fns";
import { User, Flag, Image as ImageIcon, AlertCircle, Calendar, Mail, MapPin, FileText } from "lucide-react";

interface ReportDetailsModalProps {
    reportId: string | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function ReportDetailsModal({
    reportId,
    isOpen,
    onClose,
}: ReportDetailsModalProps) {
    const [report, setReport] = useState<Report | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchReportDetails = useCallback(async () => {
        if (!reportId) return;

        setIsLoading(true);
        setError(null);
        try {
            const response = await adminApi.getReportById(reportId);
            // The API returns ApiResponse<ApiResponse<Report>> due to double wrapping
            // We need to access the nested data
            const reportData = (response as any).data?.data || (response as any).data;
            if (response.success && reportData) {
                setReport(reportData as Report);
            } else {
                setError("Failed to load report details");
            }
        } catch (err) {
            console.error("Error fetching report details:", err);
            setError(err instanceof Error ? err.message : "Failed to load report details");
        } finally {
            setIsLoading(false);
        }
    }, [reportId]);

    useEffect(() => {
        if (isOpen && reportId) {
            fetchReportDetails();
        } else {
            setReport(null);
            setError(null);
        }
    }, [isOpen, reportId, fetchReportDetails]);

    const getReasonLabel = (reason: string) => {
        const labels: Record<string, string> = {
            inappropriate: "Inappropriate Content",
            copyright: "Copyright Infringement",
            spam: "Spam or Misleading",
            violence: "Violence or Harmful",
            nudity: "Nudity or Sexual Content",
            hate_speech: "Hate Speech",
            other: "Other",
        };
        return labels[reason] || reason;
    };

    const getStatusBadge = (status: string) => {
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

    // Handle both populated artworkId and artwork fields
    const artwork = report ? ((report as any).artwork || (report as any).artworkId) : null;
    const reporter = report ? ((report as any).reporter || (report as any).reporterId) : null;
    const artist = artwork && typeof artwork !== 'string' && artwork.artistId ?
        (artwork.artistId.id ? artwork.artistId : artwork.artistId) : null;

    const primaryAsset = artwork && typeof artwork !== 'string' && artwork.assets
        ? artwork.assets[artwork.primaryAssetIndex ?? 0]
        : null;
    const imageUrl = primaryAsset?.watermarkedUrl || primaryAsset?.url || "";

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Flag className="h-5 w-5" />
                        Report Details
                    </DialogTitle>
                    <DialogDescription>
                        View complete information about this report
                    </DialogDescription>
                </DialogHeader>

                {isLoading && (
                    <div className="flex justify-center items-center py-12">
                        <Loader />
                    </div>
                )}

                {error && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                        <p className="text-red-500">{error}</p>
                        <Button variant="outline" onClick={fetchReportDetails} className="mt-4">
                            Retry
                        </Button>
                    </div>
                )}

                {!isLoading && !error && report && (
                    <div className="space-y-6">
                        {/* Header Section */}
                        <div className="rounded-xl border bg-gradient-to-r from-muted/40 to-transparent p-6">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground">Report ID</div>
                                    <div className="text-2xl font-semibold tracking-tight break-words leading-tight">
                                        {report.id}
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm text-muted-foreground">
                                            Reported on {format(new Date(report.createdAt), "MMM d, yyyy 'at' HH:mm")}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                                    {getStatusBadge(report.status)}
                                    <Badge variant="destructive">
                                        {getReasonLabel(report.reason)}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {/* Artwork Preview Section */}
                        {artwork && typeof artwork !== 'string' && imageUrl && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <ImageIcon className="h-5 w-5" />
                                        Reported Artwork
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="relative w-full aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden mb-4">
                                        <Image
                                            src={imageUrl}
                                            alt={artwork.title || "Artwork"}
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Title</p>
                                            <p className="text-base font-semibold">{artwork.title || "Untitled"}</p>
                                        </div>
                                        {artwork.description && (
                                            <div>
                                                <p className="text-xs text-muted-foreground mb-1">Description</p>
                                                <p className="text-sm leading-relaxed">{artwork.description}</p>
                                            </div>
                                        )}
                                        {(artwork.categories && artwork.categories.length > 0) || (artwork.tags && artwork.tags.length > 0) ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {artwork.categories && artwork.categories.length > 0 && (
                                                    <div>
                                                        <p className="text-xs text-muted-foreground mb-2">Categories</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {artwork.categories.map((cat: string, idx: number) => (
                                                                <Badge key={idx} variant="secondary">{cat}</Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                {artwork.tags && artwork.tags.length > 0 && (
                                                    <div>
                                                        <p className="text-xs text-muted-foreground mb-2">Tags</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {artwork.tags.map((tag: string, idx: number) => (
                                                                <Badge key={idx} variant="outline">{tag}</Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : null}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                            {/* Artwork & Artist Info - Left Column (2/3 width) */}
                            <div className="xl:col-span-2 space-y-6">
                                {artwork && typeof artwork !== 'string' ? (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Artwork Details</CardTitle>
                                        </CardHeader>
                                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-muted-foreground">Title</div>
                                                <div className="font-medium">{artwork.title || "—"}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="text-xs text-muted-foreground">Status</div>
                                                <div className="font-medium capitalize">{artwork.status || "—"}</div>
                                            </div>
                                            {artwork.description && (
                                                <div className="md:col-span-2 space-y-1">
                                                    <div className="text-xs text-muted-foreground">Description</div>
                                                    <div className="font-medium whitespace-pre-wrap leading-relaxed">{artwork.description}</div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <Card>
                                        <CardContent className="py-8 text-center text-muted-foreground">
                                            Artwork details not available
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Artist Information */}
                                {artist && (
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg flex items-center gap-2">
                                                <User className="h-5 w-5" />
                                                Artist Information
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <User className="h-3 w-3" />
                                                    Username
                                                </div>
                                                <div className="font-medium">{artist.username || "—"}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Mail className="h-3 w-3" />
                                                    Email
                                                </div>
                                                <div className="font-medium">{artist.email || "—"}</div>
                                            </div>
                                            {artist.location && (
                                                <div className="space-y-1">
                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" />
                                                        Location
                                                    </div>
                                                    <div className="font-medium">{artist.location}</div>
                                                </div>
                                            )}
                                            <div className="space-y-1">
                                                <div className="text-xs text-muted-foreground">Role</div>
                                                <Badge variant="secondary">{artist.role || "—"}</Badge>
                                            </div>
                                            {artist.bio && (
                                                <div className="md:col-span-2 space-y-1">
                                                    <div className="text-xs text-muted-foreground">Bio</div>
                                                    <div className="font-medium leading-relaxed">{artist.bio}</div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}
                            </div>

                            {/* Report Information - Right Column (1/3 width) */}
                            <div className="space-y-6">
                                {/* Reporter Information */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <User className="h-5 w-5" />
                                            Reporter
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {reporter && typeof reporter !== 'string' ? (
                                            <>
                                                <div className="space-y-1">
                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <User className="h-3 w-3" />
                                                        Username
                                                    </div>
                                                    <div className="font-medium">{reporter.username || "—"}</div>
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Mail className="h-3 w-3" />
                                                        Email
                                                    </div>
                                                    <div className="font-medium">{reporter.email || "—"}</div>
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="text-xs text-muted-foreground">Role</div>
                                                    <Badge variant="outline">{reporter.role || "—"}</Badge>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-sm text-muted-foreground">Reporter details not available</div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Report Details */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Flag className="h-5 w-5" />
                                            Report Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-1">
                                            <div className="text-xs text-muted-foreground">Reason</div>
                                            <Badge variant="destructive" className="text-sm">
                                                {getReasonLabel(report.reason)}
                                            </Badge>
                                        </div>
                                        {report.description && (
                                            <div className="space-y-1">
                                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <FileText className="h-3 w-3" />
                                                    Additional Details
                                                </div>
                                                <div className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/50 p-3 rounded-md">
                                                    {report.description}
                                                </div>
                                            </div>
                                        )}
                                        <div className="space-y-1 pt-2 border-t">
                                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                Reported At
                                            </div>
                                            <div className="text-sm font-medium">
                                                {format(new Date(report.createdAt), "MMM d, yyyy HH:mm")}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

