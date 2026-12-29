"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    AlertCircle,
    CheckCircle2,
    XCircle,
    Flag,
    Eye,
    RefreshCw,
    FileText
} from "lucide-react";
import { adminApi } from "@/api/admin";
import type { Artwork } from "@/api/admin/types";
import { toast } from "sonner";
import Image from "next/image";
import { format } from "date-fns";
import ArtworkAction from "./artworks-action";
import { getDisplayAssetUrl } from "@/utils/artwork-helpers";
import StatsGrid from "@/components/composed/stats/stats-grid";
import { Loader } from "@/components/ui/loaders";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface ReviewQueueItem extends Artwork {
    reportCount?: number;
    pendingReportCount?: number;
}

export default function ReviewQueuePage() {
    const router = useRouter();
    const [type, setType] = useState<string>("all");
    const [page, setPage] = useState(1);
    const [artworks, setArtworks] = useState<ReviewQueueItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [reasonDialog, setReasonDialog] = useState<{
        open: boolean;
        artworkId: string;
        action: string;
        status: string;
    } | null>(null);
    const [reason, setReason] = useState("");

    const fetchReviewQueue = useCallback(async () => {
        setLoading(true);
        try {
            const response = await adminApi.getReviewQueue({
                type,
                page,
                limit: 20
            });

            if (response.success && response.data) {
                setArtworks(response.data.items || []);
                setTotalPages(response.data.totalPages || 1);
                setTotal(response.data.total || 0);
            } else {
                toast.error(response.message || "Failed to fetch review queue");
            }
        } catch (error) {
            console.error("Error fetching review queue:", error);
            toast.error("An error occurred");
        } finally {
            setLoading(false);
        }
    }, [type, page]);

    useEffect(() => {
        fetchReviewQueue();
    }, [fetchReviewQueue]);

    const requiresReason = (action: string): boolean => {
        return ['reject', 'flag', 'remove', 'archive'].includes(action.toLowerCase());
    };

    const handleQuickAction = async (artworkId: string, action: string, status: string) => {
        // Check if reason is required
        if (requiresReason(action)) {
            setReason("");
            setReasonDialog({ open: true, artworkId, action, status });
            return;
        }

        // Execute action without reason
        await executeAction(artworkId, action, status);
    };

    const executeAction = async (artworkId: string, action: string, status: string, actionReason?: string) => {
        try {
            const response = await adminApi.bulkUpdateArtworks([artworkId], status, action, actionReason);
            if (response.success) {
                toast.success(`Artwork ${action}d successfully`);
                setReasonDialog(null);
                setReason("");
                fetchReviewQueue();
            } else {
                toast.error(response.message || "Failed to update artwork");
            }
        } catch (error) {
            console.error("Quick action error:", error);
            toast.error("An error occurred");
        }
    };

    // const getStatusBadge = (status: string | undefined) => {
    //     if (!status) {
    //         return <Badge variant="outline">Unknown</Badge>;
    //     }
    //     const variants: Record<string, "default" | "destructive" | "outline" | "secondary"> = {
    //         published: "default",
    //         flagged: "destructive",
    //         draft: "outline",
    //         archived: "secondary",
    //         removed: "destructive"
    //     };
    //     return (
    //         <Badge variant={variants[status] || "outline"}>
    //             {status.charAt(0).toUpperCase() + status.slice(1)}
    //         </Badge>
    //     );
    // };

    const stats = useMemo(() => {
        return {
            total: artworks.length,
            flagged: artworks.filter(a => a.status === 'flagged').length,
            draft: artworks.filter(a => a.status === 'draft').length,
            reported: artworks.filter(a => (a.pendingReportCount || 0) > 0).length
        };
    }, [artworks]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Content Review Queue</h1>
                        <p className="text-gray-600 mt-2">Review and moderate artworks requiring attention</p>
                    </div>
                    <Button variant="outline" onClick={fetchReviewQueue} disabled={loading}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>

                {/* Stats */}
                <StatsGrid
                    items={[
                        {
                            id: "total-pending",
                            label: "Total Pending",
                            value: stats.total.toLocaleString(),
                            sublabel: "Items requiring review",
                            icon: <FileText className="h-4 w-4" />
                        },
                        {
                            id: "flagged",
                            label: "Flagged",
                            value: stats.flagged.toLocaleString(),
                            sublabel: "Requires attention",
                            icon: <AlertCircle className="h-4 w-4" />
                        },
                        {
                            id: "drafts",
                            label: "Drafts",
                            value: stats.draft.toLocaleString(),
                            sublabel: "Awaiting publication",
                            icon: <FileText className="h-4 w-4" />
                        },
                        {
                            id: "reported",
                            label: "Reported",
                            value: stats.reported.toLocaleString(),
                            sublabel: "User reports",
                            icon: <Flag className="h-4 w-4" />
                        }
                    ]}
                />

                {/* Filter Tabs */}
                <Tabs value={type} onValueChange={(value) => { setType(value); setPage(1); }}>
                    <TabsList>
                        <TabsTrigger value="all">All Pending</TabsTrigger>
                        <TabsTrigger value="flagged">Flagged</TabsTrigger>
                        <TabsTrigger value="draft">Drafts</TabsTrigger>
                        <TabsTrigger value="reported">Reported</TabsTrigger>
                    </TabsList>

                    <TabsContent value={type} className="space-y-4">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader  />
                            </div>
                        ) : artworks.length === 0 ? (
                            <Card>
                                <CardContent className="py-12 text-center">
                                    <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                    <p className="text-gray-600">No artworks in review queue</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-4">
                                {artworks.map((artwork) => (
                                    <Card key={artwork.id} className="hover:shadow-md transition-shadow">
                                        <CardContent className="p-6">
                                            <div className="flex gap-6">
                                                {/* Thumbnail */}
                                                <div className="relative w-32 h-32 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                                                    {artwork.assets && artwork.assets.length > 0 ? (
                                                        <Image
                                                            src={getDisplayAssetUrl(artwork)}
                                                            alt={artwork.title}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex items-center justify-center h-full text-gray-400">
                                                            <Eye className="h-8 w-8" />
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Details */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex-1 min-w-0">
                                                            <h3 className="text-lg font-semibold truncate">{artwork.title}</h3>
                                                            <p className="text-sm text-muted-foreground mt-1">
                                                                by {artwork.artist?.username || artwork.artist?.email || "Unknown"}
                                                            </p>
                                                            {artwork.description && (
                                                                <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                                                    {artwork.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                                                            {/* Status Badge */}
                                                            {artwork.status === 'flagged' && (
                                                                <Badge variant="destructive" className="bg-yellow-500 hover:bg-yellow-600">
                                                                    <Flag className="h-3 w-3 mr-1" />
                                                                    Flagged
                                                                </Badge>
                                                            )}
                                                            {artwork.status === 'draft' && (
                                                                <Badge variant="outline" className="bg-gray-100">
                                                                    <FileText className="h-3 w-3 mr-1" />
                                                                    Draft
                                                                </Badge>
                                                            )}
                                                            {(artwork.reportCount || 0) > 0 && (
                                                                <Badge variant="destructive">
                                                                    <AlertCircle className="h-3 w-3 mr-1" />
                                                                    {artwork.reportCount} report{artwork.reportCount !== 1 ? 's' : ''}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
                                                        <span>Views: {artwork.viewsCount || 0}</span>
                                                        <span>Saves: {artwork.savesCount || 0}</span>
                                                        <span>Created: {format(new Date(artwork.createdAt), "MMM dd, yyyy")}</span>
                                                    </div>

                                                    {/* Reason for being in pending queue */}
                                                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                                        <div className="flex items-start gap-2">
                                                            <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                                            <div className="flex-1">
                                                                <p className="text-sm font-medium text-blue-900 mb-1">Reason for Review:</p>
                                                                <div className="flex flex-wrap gap-2 text-sm text-blue-800">
                                                                    {artwork.status === 'flagged' && (
                                                                        <span className="inline-flex items-center gap-1">
                                                                            <Flag className="h-3 w-3" />
                                                                            Artwork has been flagged for review
                                                                        </span>
                                                                    )}
                                                                    {artwork.status === 'draft' && (
                                                                        <span className="inline-flex items-center gap-1">
                                                                            <FileText className="h-3 w-3" />
                                                                            Artwork is in draft status and awaiting publication
                                                                        </span>
                                                                    )}
                                                                    {(artwork.reportCount || 0) > 0 && (
                                                                        <span className="inline-flex items-center gap-1">
                                                                            <AlertCircle className="h-3 w-3" />
                                                                            {artwork.reportCount} user report{artwork.reportCount !== 1 ? 's' : ''} submitted
                                                                            {artwork.pendingReportCount && artwork.pendingReportCount > 0 && (
                                                                                <span className="ml-1">({artwork.pendingReportCount} pending)</span>
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Quick Actions */}
                                                    <div className="flex items-center gap-2 mt-4">
                                                        <ArtworkAction artwork={artwork} />
                                                        {artwork.status === 'flagged' && (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleQuickAction(artwork.id, 'approve', 'published')}
                                                                >
                                                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                                                    Approve
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleQuickAction(artwork.id, 'reject', 'archived')}
                                                                >
                                                                    <XCircle className="h-4 w-4 mr-2" />
                                                                    Reject
                                                                </Button>
                                                            </>
                                                        )}
                                                        {artwork.status === 'draft' && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => handleQuickAction(artwork.id, 'approve', 'published')}
                                                            >
                                                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                                                Publish
                                                            </Button>
                                                        )}
                                                        {(artwork.reportCount || 0) > 0 && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => router.push(`/admin/reports/artwork/${artwork.id}`)}
                                                            >
                                                                <Flag className="h-4 w-4 mr-2" />
                                                                View Reports
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-muted-foreground">
                                            Page {page} of {totalPages} ({total} total)
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                                disabled={page === 1 || loading}
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                                disabled={page === totalPages || loading}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            {/* Reason Dialog */}
            <Dialog
                open={reasonDialog !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setReasonDialog(null);
                        setReason("");
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm {reasonDialog?.action ? reasonDialog.action.charAt(0).toUpperCase() + reasonDialog.action.slice(1) : 'Action'}</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for this action. This will be sent to the artist.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2 py-4">
                        <Label htmlFor="reason">Reason *</Label>
                        <Textarea
                            id="reason"
                            placeholder="Please provide a reason for this action (e.g., violation of community guidelines, inappropriate content, etc.)"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={4}
                            required
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setReasonDialog(null);
                                setReason("");
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                if (reasonDialog && reason.trim()) {
                                    executeAction(reasonDialog.artworkId, reasonDialog.action, reasonDialog.status, reason.trim());
                                } else {
                                    toast.error("Please provide a reason");
                                }
                            }}
                            disabled={!reason.trim()}
                            variant={reasonDialog?.action === 'remove' ? 'danger' : 'primary'}
                        >
                            Confirm {reasonDialog?.action ? reasonDialog.action.charAt(0).toUpperCase() + reasonDialog.action.slice(1) : ''}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

