"use client";

import type { Artwork, ArtworkAsset, ArtworkLicense } from "@/api/admin/types";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Eye,
    ExternalLink,
    Calendar,
    User,
    Tag,
    DollarSign,
    Shield,
    FileText,
    Clock,
    Image as ImageIcon,
    Palette,
    Flag,
    CheckCircle,
    XCircle,
    Trash2,
    MoveHorizontal,
    MoveVertical,
    Square,
    Ruler
} from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";
import { getDisplayAssetUrl, getPrimaryAsset } from "@/utils/artwork-helpers";

interface ArtworkActionProps {
    artwork: Artwork;
    onActionComplete?: () => void;
}

type ArtworkDialogAction = "flag" | "unflag" | "approve" | "archive" | "remove";

const ACTION_STATUS_MAP: Record<ArtworkDialogAction, Artwork["status"]> = {
    flag: "flagged",
    unflag: "published",
    approve: "published",
    archive: "archived",
    remove: "removed",
};

const ACTION_SUCCESS_MESSAGES: Record<ArtworkDialogAction, string> = {
    flag: "Artwork flagged for review.",
    unflag: "Artwork restored to published.",
    approve: "Artwork approved and published.",
    archive: "Artwork archived successfully.",
    remove: "Artwork removed from the catalog.",
};

const ACTION_ERROR_MESSAGES: Record<ArtworkDialogAction, string> = {
    flag: "Failed to flag artwork.",
    unflag: "Failed to restore artwork.",
    approve: "Failed to approve artwork.",
    archive: "Failed to archive artwork.",
    remove: "Failed to remove artwork.",
};

export default function ArtworkAction({ artwork, onActionComplete }: ArtworkActionProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [currentStatus, setCurrentStatus] = useState<Artwork["status"]>(artwork.status);
    const [pendingAction, setPendingAction] = useState<ArtworkDialogAction | null>(null);
    const [reason, setReason] = useState("");
    const [previewUrl, setPreviewUrl] = useState<string>(() => {
        return getDisplayAssetUrl(artwork);
    });

    useEffect(() => {
        setCurrentStatus(artwork.status);
    }, [artwork.status]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "published":
                return "bg-green-100 text-green-800 border-green-200";
            case "flagged":
                return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "pending":
                return "bg-amber-100 text-amber-800 border-amber-200";
            case "draft":
                return "bg-gray-100 text-gray-800 border-gray-200";
            case "archived":
            case "rejected":
                return "bg-slate-100 text-slate-800 border-slate-200";
            case "removed":
                return "bg-red-100 text-red-800 border-red-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getLicenseStatusColor = (status: string | undefined) => {
        if (!status) return "bg-gray-100 text-gray-800 border-gray-200";
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800 border-green-200";
            case "revoked":
                return "bg-red-100 text-red-800 border-red-200";
            case "refunded":
                return "bg-orange-100 text-orange-800 border-orange-200";
            case "expired":
                return "bg-gray-100 text-gray-800 border-gray-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };


    const getOrientationIcon = (orientation: string) => {
        switch (orientation) {
            case "landscape":
                return <MoveHorizontal className="h-4 w-4" />;
            case "portrait":
                return <MoveVertical className="h-4 w-4" />;
            case "square":
                return <Square className="h-4 w-4" />;
            default:
                return <Ruler className="h-4 w-4" />;
        }
    };

    const formatStatusLabel = (status: string) =>
        status.charAt(0).toUpperCase() + status.slice(1);

    useEffect(() => {
        const nextUrl = getDisplayAssetUrl(artwork);
        setPreviewUrl(nextUrl);
    }, [artwork]);

    const handleViewImage = () => {
        if (!previewUrl) return;
        window.open(previewUrl, '_blank');
    };

    const handlePreviewError = () => {
        // Try another asset as fallback if available
        const primaryAsset = getPrimaryAsset(artwork);
        const fallback = artwork.assets?.find((asset) => asset.url && asset.url !== previewUrl && asset.url !== primaryAsset?.url)?.url || "";
        setPreviewUrl(fallback || getDisplayAssetUrl(artwork));
    };

    const requiresReason = (action: ArtworkDialogAction): boolean => {
        return ['flag', 'archive', 'remove'].includes(action);
    };

    const handleActionClick = (action: ArtworkDialogAction) => {
        if (requiresReason(action)) {
            setPendingAction(action);
            setReason("");
        } else {
            handleAction(action);
        }
    };

    const handleAction = async (action: ArtworkDialogAction, actionReason?: string) => {
        // Validate reason for actions that require it
        if (requiresReason(action) && !actionReason?.trim()) {
            toast.error("Please provide a reason for this action");
            return;
        }

        setIsLoading(true);
        try {
            const targetStatus = ACTION_STATUS_MAP[action];
            const response = await adminApi.bulkUpdateArtworks([artwork.id], targetStatus, action, actionReason?.trim() || undefined);
            if (response.success) {
                setCurrentStatus(targetStatus);
                toast.success(ACTION_SUCCESS_MESSAGES[action]);
                setIsOpen(false);
                setPendingAction(null);
                setReason("");
                onActionComplete?.();
            } else {
                toast.error(response.message || ACTION_ERROR_MESSAGES[action]);
            }
        } catch (error) {
            console.error("Action error:", error);
            toast.error(ACTION_ERROR_MESSAGES[action]);
        } finally {
            setIsLoading(false);
        }
    };

    const isFlagged = currentStatus === 'flagged';
    const isPublished = currentStatus === 'published';
    const isArchived = currentStatus === 'archived' || currentStatus === 'rejected';
    const isRemoved = currentStatus === 'removed';


    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <div className="flex items-center px-2 py-1.5 text-sm cursor-pointer bg-accent hover:text-accent-foreground rounded-sm">
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                </div>
            </DialogTrigger>
            <DialogContent
                className="max-w-7xl max-h-[95vh] overflow-y-auto p-0"
            >
                {/* Header Section */}
                <div className="sticky top-0 z-10 bg-background border-b px-6 py-4">
                    <DialogHeader className="pb-0">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <DialogTitle className="text-2xl font-bold flex items-center gap-3 mb-2">
                                    <Palette className="h-6 w-6 text-primary" />
                                    {artwork.title}
                                </DialogTitle>
                                {artwork.description && (
                                    <p className="text-muted-foreground text-sm ml-9 line-clamp-2">
                                        {artwork.description}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge className={getStatusColor(currentStatus)}>
                                    {formatStatusLabel(currentStatus)}
                                </Badge>
                                <div className="flex items-center gap-2">
                                    {/* Action Buttons */}
                                    {!isFlagged && !isRemoved && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleActionClick('flag')}
                                            disabled={isLoading}
                                        >
                                            <Flag className="h-4 w-4 mr-2" />
                                            Flag
                                        </Button>
                                    )}
                                    {isFlagged && !isRemoved && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleAction('unflag')}
                                            disabled={isLoading}
                                        >
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Unflag
                                        </Button>
                                    )}
                                    {!isPublished && (
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => handleAction('approve')}
                                            disabled={isLoading}
                                        >
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Approve & Publish
                                        </Button>
                                    )}
                                    {!isArchived && !isRemoved && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleActionClick('archive')}
                                            disabled={isLoading}
                                        >
                                            <XCircle className="h-4 w-4 mr-2" />
                                            Archive
                                        </Button>
                                    )}
                                    {!isRemoved && (
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={() => handleActionClick('remove')}
                                            disabled={isLoading}
                                        >
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            Remove
                                        </Button>
                                    )}
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                                    Close
                                </Button>
                            </div>
                        </div>
                    </DialogHeader>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                    {/* Left Column - Artwork Preview */}
                    <div className="space-y-4">
                        <Card className="overflow-hidden">
                            <CardContent className="p-0">
                                {previewUrl ? (
                                    <div className="space-y-4">
                                        <div className="relative aspect-square w-full overflow-hidden bg-muted rounded-t-lg">
                                            <Image
                                                src={previewUrl}
                                                alt={artwork.title}
                                                fill
                                                unoptimized
                                                onError={handlePreviewError}
                                                className="object-contain hover:scale-105 transition-transform duration-300 cursor-pointer"
                                                onClick={handleViewImage}
                                            />
                                        </div>
                                        {artwork.assets.length > 1 && (
                                            <div className="p-4">
                                                <div className="text-sm font-medium text-muted-foreground mb-2">
                                                    Additional Assets ({artwork.assets.length})
                                                </div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    {artwork.assets.slice(0, 8).map((asset: ArtworkAsset, index: number) => (
                                                        <div
                                                            key={index}
                                                            className="relative aspect-square overflow-hidden rounded-lg border cursor-pointer hover:scale-105 transition-transform duration-200 bg-muted"
                                                            onClick={() => window.open(asset.url, '_blank')}
                                                        >
                                                            <Image
                                                                src={asset.url}
                                                                alt={`${artwork.title} ${index + 1}`}
                                                                fill
                                                                unoptimized
                                                                className="object-contain"
                                                            />
                                                        </div>
                                                    ))}
                                                    {artwork.assets.length > 8 && (
                                                        <div className="flex items-center justify-center aspect-square bg-muted rounded-lg border text-xs text-muted-foreground">
                                                            +{artwork.assets.length - 8}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        <div className="px-4 pb-4">
                                            <Button
                                                variant="outline"
                                                className="w-full"
                                                onClick={handleViewImage}
                                                disabled={!artwork.assets || artwork.assets.length === 0}
                                            >
                                                <ExternalLink className="mr-2 h-4 w-4" />
                                                View Full Image
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-48 bg-muted">
                                        <span className="text-muted-foreground">No images available</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Asset Details - Compact */}
                        {artwork.assets && artwork.assets.length > 0 && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <ImageIcon className="h-4 w-4" />
                                        Assets ({artwork.assets.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="max-h-[300px] overflow-y-auto px-4 pb-4 space-y-2">
                                        {artwork.assets.map((asset: ArtworkAsset, index: number) => (
                                            <div key={index} className="border rounded p-2.5 hover:bg-muted/50 transition-colors">
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <span className="font-medium text-sm truncate flex-1">
                                                        {asset.originalFilename || `Asset ${index + 1}`}
                                                    </span>
                                                    <Badge variant="outline" className="capitalize text-xs ml-2">
                                                        {asset.type}
                                                    </Badge>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                                                    {asset.mimeType && <div>Type: {asset.mimeType}</div>}
                                                    {asset.sizeBytes && <div>Size: {(asset.sizeBytes / 1024).toFixed(1)} KB</div>}
                                                    {asset.width && asset.height && <div>Dim: {asset.width}×{asset.height}</div>}
                                                    {asset.durationSeconds && <div>Dur: {asset.durationSeconds}s</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Quick Stats */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Clock className="h-4 w-4" />
                                    Quick Stats
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground">Views</span>
                                        <div className="mt-1 text-lg font-semibold">{artwork.viewsCount || 0}</div>
                                    </div>
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground">Saves</span>
                                        <div className="mt-1 text-lg font-semibold">{artwork.savesCount || 0}</div>
                                    </div>
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground">Orientation</span>
                                        <div className="mt-1 flex items-center gap-1 text-sm">
                                            <span>{getOrientationIcon(artwork.orientation)}</span>
                                            <span className="capitalize">{artwork.orientation}</span>
                                        </div>
                                    </div>
                                    {artwork.price && (
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground">Base Price</span>
                                            <div className="mt-1 text-sm font-semibold flex items-center gap-1">
                                                <DollarSign className="h-3 w-3" />
                                                ${artwork.price.toFixed(2)}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>


                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-3">
                        {/* Basic Information */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {artwork.description && (
                                    <>
                                        <div>
                                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</span>
                                            <p className="mt-2 text-sm leading-relaxed">
                                                {artwork.description}
                                            </p>
                                        </div>
                                        <Separator />
                                    </>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    {artwork.categories && artwork.categories.length > 0 && (
                                        <div>
                                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Categories</span>
                                            <div className="mt-2 flex flex-wrap gap-1">
                                                {artwork.categories.map((category: string, index: number) => (
                                                    <Badge key={index} variant="outline" className="text-xs capitalize">
                                                        {category}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {artwork.style && artwork.style.length > 0 && (
                                        <div>
                                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Style</span>
                                            <div className="mt-2 flex flex-wrap gap-1">
                                                {artwork.style.map((style: string, index: number) => (
                                                    <Badge key={index} variant="default" className="text-xs capitalize">
                                                        {style}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {artwork.tags && artwork.tags.length > 0 && (
                                    <div>
                                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tags</span>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {artwork.tags.map((tag: string, index: number) => (
                                                <Badge key={index} variant="secondary" className="text-xs">
                                                    <Tag className="h-3 w-3 mr-1" />
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {artwork.mood && artwork.mood.length > 0 && (
                                    <div>
                                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Mood</span>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {artwork.mood.map((mood: string, index: number) => (
                                                <Badge key={index} variant="secondary" className="text-xs capitalize">
                                                    {mood}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <Separator />

                                <div className="grid grid-cols-2 gap-4">
                                    {artwork.allowPrint !== undefined && (
                                        <div>
                                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Print Allowed</span>
                                            <div className="mt-2">
                                                <Badge variant={artwork.allowPrint ? "default" : "secondary"}>
                                                    {artwork.allowPrint ? "Yes" : "No"}
                                                </Badge>
                                            </div>
                                        </div>
                                    )}

                                    {artwork.minPrintPrice && (
                                        <div>
                                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Min Print Price</span>
                                            <div className="mt-2 text-sm font-semibold flex items-center gap-1">
                                                <DollarSign className="h-4 w-4" />
                                                ${artwork.minPrintPrice.toFixed(2)}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Combined: Artist & Technical Info */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Artist & Technical
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {artwork.artist ? (
                                    <>
                                        <div className="flex items-center gap-3">
                                            {artwork.artist.avtarUrl && (
                                                <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 flex-shrink-0">
                                                    <Image
                                                        src={artwork.artist.avtarUrl}
                                                        alt={artwork.artist.username}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <div className="font-semibold text-sm truncate">{artwork.artist.username}</div>
                                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                    <Badge variant={artwork.artist.isVerified ? "default" : "secondary"} className="text-xs">
                                                        {artwork.artist.isVerified ? "Verified" : "Unverified"}
                                                    </Badge>
                                                    <Badge variant="outline" className="capitalize text-xs">
                                                        {artwork.artist.status}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <span className="text-xs font-medium text-muted-foreground">Email</span>
                                                <a href={`mailto:${artwork.artist.email}`} className="block text-sm text-primary hover:underline truncate mt-0.5" title={artwork.artist.email}>
                                                    {artwork.artist.email}
                                                </a>
                                            </div>
                                            {artwork.artist.location && (
                                                <div>
                                                    <span className="text-xs font-medium text-muted-foreground">Location</span>
                                                    <div className="text-sm truncate mt-0.5">{artwork.artist.location}</div>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-muted-foreground text-sm">No artist info</div>
                                )}
                                <Separator />
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground">Artwork ID</span>
                                        <div className="font-mono bg-muted p-2 rounded break-all text-xs mt-1">
                                            {artwork.id}
                                        </div>
                                    </div>
                                    {artwork.projectId && (
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground">Project ID</span>
                                            <div className="font-mono bg-muted p-2 rounded break-all text-xs mt-1">
                                                {artwork.projectId}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground">Created</span>
                                        <div className="flex items-center gap-1 mt-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span className="text-sm">{new Date(artwork.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground">Updated</span>
                                        <div className="flex items-center gap-1 mt-1">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span className="text-sm">{new Date(artwork.updatedAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* License Information - Scrollable */}
                        {artwork.license && artwork.license.length > 0 && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <Shield className="h-4 w-4" />
                                        Licenses ({artwork.license.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="max-h-[400px] overflow-y-auto px-4 pb-4 space-y-3">
                                        {artwork.license.map((license, index) => {
                                            const licenses = artwork.license!;

                                            // Handle case where license might be just an ID string (not populated)
                                            if (typeof license === 'string') {
                                                return (
                                                    <div key={license || index} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-semibold text-sm text-muted-foreground">
                                                                License ID: {license}
                                                            </span>
                                                            <Badge variant="outline" className="text-xs">
                                                                Not Loaded
                                                            </Badge>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground">
                                                            License details not available. This may be a reference that needs to be populated.
                                                        </p>
                                                    </div>
                                                );
                                            }

                                            // Handle populated license object - type guard to ensure it's an object
                                            if (!license || typeof license !== 'object') {
                                                return (
                                                    <div key={index} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                                                        <span className="font-semibold text-sm text-muted-foreground">
                                                            Invalid License Data
                                                        </span>
                                                    </div>
                                                );
                                            }

                                            const licenseObj = license as ArtworkLicense;
                                            const configName = licenseObj.name;
                                            const licenseType = licenseObj.licenseType;
                                            const status = licenseObj.status || 'active';
                                            const price = licenseObj.price ?? 0;
                                            const currency = licenseObj.currency || 'USD';

                                            // Determine display name
                                            const displayName = configName ||
                                                (licenseType ? `${String(licenseType).charAt(0).toUpperCase()}${String(licenseType).slice(1)} License` : 'License');

                                            return (
                                                <div key={licenseObj.id || index} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-semibold text-sm">
                                                            {displayName}
                                                        </span>
                                                        <Badge className={getLicenseStatusColor(status)}>
                                                            {String(status).charAt(0).toUpperCase() + String(status).slice(1)}
                                                        </Badge>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                                        {licenseType && (
                                                            <div>
                                                                <span className="text-xs font-medium text-muted-foreground">Type</span>
                                                                <div className="mt-1">
                                                                    <Badge variant="outline" className="capitalize text-xs">
                                                                        {String(licenseType)}
                                                                    </Badge>
                                                                </div>
                                                            </div>
                                                        )}
                                                        {price > 0 && (
                                                            <div>
                                                                <span className="text-xs font-medium text-muted-foreground">Price</span>
                                                                <div className="mt-1 text-sm font-semibold flex items-center gap-1">
                                                                    <DollarSign className="h-3.5 w-3.5" />
                                                                    {price.toFixed(2)} {currency}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {licenseObj.isPerpetual !== undefined && (
                                                        <div className="text-sm">
                                                            <span className="text-xs font-medium text-muted-foreground">Duration: </span>
                                                            <span>{licenseObj.isPerpetual ? 'Perpetual' : licenseObj.validUntil ? new Date(licenseObj.validUntil).toLocaleDateString() : 'N/A'}</span>
                                                        </div>
                                                    )}

                                                    {licenseObj.maxCopies && (
                                                        <div className="text-sm">
                                                            <span className="text-xs font-medium text-muted-foreground">Max Copies: </span>
                                                            <span>{licenseObj.maxCopies}</span>
                                                        </div>
                                                    )}

                                                    {(licenseObj.usageRights && licenseObj.usageRights.length > 0) || (licenseObj.restrictions && licenseObj.restrictions.length > 0) ? (
                                                        <div className="flex flex-wrap gap-1 pt-1">
                                                            {licenseObj.usageRights?.map((right: string, idx: number) => (
                                                                <Badge key={idx} variant="secondary" className="text-xs px-1.5 py-0.5 capitalize">
                                                                    {String(right).replace(/_/g, ' ')}
                                                                </Badge>
                                                            ))}
                                                            {licenseObj.restrictions?.map((restriction: string, idx: number) => (
                                                                <Badge key={idx} variant="outline" className="text-xs px-1.5 py-0.5 capitalize">
                                                                    {String(restriction).replace(/_/g, ' ')}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    ) : null}

                                                    {index < licenses.length - 1 && <Separator className="my-2" />}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        )}


                    </div>
                </div>
            </DialogContent>

            {/* Confirmation Dialog for Actions Requiring Reason */}
            <Dialog open={pendingAction !== null} onOpenChange={(open) => {
                if (!open) {
                    setPendingAction(null);
                    setReason("");
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm {pendingAction ? ACTION_SUCCESS_MESSAGES[pendingAction].split('.')[0] : 'Action'}</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to {pendingAction} this artwork? Please provide a reason for this action.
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
                                setPendingAction(null);
                                setReason("");
                            }}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => pendingAction && handleAction(pendingAction, reason)}
                            disabled={isLoading || !reason.trim()}
                            variant={pendingAction === 'remove' ? 'danger' : 'primary'}
                        >
                            {isLoading ? 'Processing...' : `Confirm ${pendingAction}`}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Dialog>
    );
}