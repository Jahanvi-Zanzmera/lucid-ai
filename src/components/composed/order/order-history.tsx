/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef } from "react";
import { useOrderHistory } from "@/hooks/query/use-order-history";
import { useSalesHistory } from "@/hooks/query/use-sales-history";
import Loader from "@/components/ui/loader";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { orderApi } from "@/api/buyer";
import { artistApi } from "@/api/artist";
import { Download, Video, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrderHistoryProps {
    type: "buyer" | "artist";
    userRole?: string;
}

export default function OrderHistory({ type, userRole }: OrderHistoryProps) {
    const [page, setPage] = useState(1);
    const limit = 20;
    const [downloadingOrderId, setDownloadingOrderId] = useState<string | null>(null);
    const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);

    // Only fetch the relevant data based on type
    const { data: orderData, isLoading: orderLoading, error: orderError } = useOrderHistory(
        page,
        limit,
        { enabled: type === "buyer" }
    );
    const { data: salesData, isLoading: salesLoading, error: salesError } = useSalesHistory(
        page,
        limit,
        { enabled: type === "artist" }
    );

    const isLoading = type === "buyer" ? orderLoading : salesLoading;
    const error = type === "buyer" ? orderError : salesError;
    const data: any = type === "buyer" ? orderData : salesData;
    const items: any = type === "buyer" ? (data?.orders || []) : (data?.sales || []);
    const pagination = data?.pagination;

    const formatCurrency = (amount: number, currency: string = "USD") => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
        }).format(amount / 100); // Convert from cents
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "completed":
                return "text-green-600 bg-green-50";
            case "pending":
                return "text-yellow-600 bg-yellow-50";
            case "failed":
                return "text-red-600 bg-red-50";
            case "refunded":
                return "text-gray-600 bg-gray-50";
            default:
                return "text-gray-600 bg-gray-50";
        }
    };

    const getArtworkLink = (artworkId: string) => {
        return type === "buyer" ? `/buyer/artwork/${artworkId}` : `/artist/artwork/${artworkId}`;
    };

    // Helper function to detect if an item is a video
    const isVideo = (item: any) => {
        // Check explicit type first
        if (item.artworkType === 'video') return true;
        // Check mimeType
        if (item.artworkMimeType?.startsWith('video/')) return true;
        // Fallback: check URL extension
        const url = item.artworkImage || '';
        const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v'];
        return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
    };

    const handleDownload = async (orderId: string) => {
        if (downloadingOrderId) return; // Prevent multiple simultaneous downloads

        setDownloadingOrderId(orderId);
        try {
            await orderApi.downloadOrder(orderId);
        } catch (error: any) {
            console.error('Download error:', error);
            alert(error.message || 'Failed to download order. Please try again.');
        } finally {
            setDownloadingOrderId(null);
        }
    };

    const handleDownloadInvoice = async (orderId: string) => {
        if (downloadingInvoiceId) return; // Prevent multiple simultaneous downloads

        setDownloadingInvoiceId(orderId);
        try {
            if (type === "buyer") {
                await orderApi.downloadInvoice(orderId);
            } else {
                await artistApi.downloadInvoice(orderId);
            }
        } catch (error: any) {
            console.error('Invoice download error:', error);
            alert(error.message || 'Failed to download invoice. Please try again.');
        } finally {
            setDownloadingInvoiceId(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                Failed to load {type === "buyer" ? "order" : "sales"} history. Please try again.
                {process.env.NODE_ENV === 'development' && (
                    <div className="mt-2 text-xs">
                        Error: {error.message || String(error)}
                    </div>
                )}
            </div>
        );
    }

    // Only show empty state if we have data but no items (not if data is still loading/undefined)
    if (data && items.length === 0) {
        return (
            <div className="text-center py-20">
                <p className="text-gray-600 text-lg mb-4">
                    No {type === "buyer" ? "purchases" : "sales"} yet
                </p>
                <Link
                    href={type === "buyer" ? "/buyer/dashboard" : "/artist/media-library"}
                    className="text-tangerine hover:text-tangerine/80 underline"
                >
                    {type === "buyer" ? "Start browsing artwork" : "Create and publish artwork"}
                </Link>
            </div>
        );
    }

    // If data is not yet available (shouldn't happen after loading, but just in case)
    if (!data) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {items.map((item: any) => (
                <div
                    key={item.id}
                    className="bg-paper border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Artwork Image/Video */}
                        <Link
                            href={getArtworkLink(item.artworkId)}
                            className="flex-shrink-0 w-full md:w-48 h-48 relative rounded-lg overflow-hidden bg-gray-100"
                        >
                            {item.artworkImage ? (
                                isVideo(item) ? (
                                    <VideoThumbnail
                                        src={item.artworkImage}
                                        alt={item.artworkTitle}
                                    />
                                ) : (
                                    <Image
                                        src={item.artworkImage}
                                        alt={item.artworkTitle}
                                        fill
                                        className="object-cover"
                                        unoptimized={item.artworkImage?.startsWith('http')}
                                    />
                                )
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    No image
                                </div>
                            )}
                        </Link>

                        {/* Order/Sale Details */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <Link
                                        href={getArtworkLink(item.artworkId)}
                                        className="text-xl font-semibold text-night-sky hover:text-tangerine transition-colors"
                                    >
                                        {item.artworkTitle}
                                    </Link>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {type === "buyer" ? (
                                            <>
                                                by{" "}
                                                <Link
                                                    href={`/artist/profile/${item.artistId}`}
                                                    className="text-tangerine hover:text-tangerine/80"
                                                >
                                                    {item.artistName}
                                                </Link>
                                            </>
                                        ) : (
                                            <>
                                                Sold to{" "}
                                                <span className="text-tangerine font-medium">
                                                    {item.buyerName}
                                                </span>
                                            </>
                                        )}
                                    </p>
                                </div>
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                        item.status
                                    )}`}
                                >
                                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <p className="text-sm text-gray-600">
                                        {type === "buyer" ? "Purchase" : "Sale"} Date
                                    </p>
                                    <p className="text-sm font-medium text-night-sky">
                                        {format(
                                            new Date(type === "buyer" ? item.purchasedAt : item.soldAt),
                                            "MMM d, yyyy 'at' h:mm a"
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Amount</p>
                                    <p className="text-lg font-semibold text-night-sky">
                                        {formatCurrency(item.amount, item.currency)}
                                    </p>
                                </div>
                                {item.licenseAssignment && (
                                    <>
                                        <div>
                                            <p className="text-sm text-gray-600">License Type</p>
                                            <p className="text-sm font-medium text-night-sky">
                                                {item.licenseAssignment.licenseType}
                                            </p>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Download Buttons - Only for completed orders */}
                            {item.status === "completed" && (
                                <div className="mt-4 pt-4 border-t border-gray-200 flex flex-col sm:flex-row gap-3">
                                    {type === "buyer" && (
                                        <Button
                                            onClick={() => handleDownload(item.id)}
                                            disabled={downloadingOrderId === item.id}
                                            variant="outline"
                                            className="w-full sm:w-auto"
                                        >
                                            {downloadingOrderId === item.id ? (
                                                <>
                                                    <Loader className="mr-2 h-4 w-4" />
                                                    Downloading...
                                                </>
                                            ) : (
                                                <>
                                                    Download License
                                                </>
                                            )}
                                        </Button>
                                    )}
                                    <Button
                                        onClick={() => handleDownloadInvoice(item.id)}
                                        disabled={downloadingInvoiceId === item.id}
                                        variant="outline"
                                        className="w-full sm:w-auto"
                                    >
                                        {downloadingInvoiceId === item.id ? (
                                            <>
                                                <Loader className="mr-2 h-4 w-4" />
                                                Downloading...
                                            </>
                                        ) : (
                                            <>
                                                Download Invoice
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, pagination.total)} of{" "}
                        {pagination.total} {type === "buyer" ? "orders" : "sales"}
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                            disabled={page === pagination.totalPages}
                            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Video Thumbnail Component
function VideoThumbnail({ src, alt }: { src: string; alt: string }) {
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    return (
        <>
            {!videoLoaded && !hasError && (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-300 to-gray-200 animate-pulse flex items-center justify-center z-0">
                    <Video className="w-12 h-12 text-gray-400" />
                </div>
            )}
            {hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-0">
                    <Video className="w-12 h-12 text-gray-400" />
                </div>
            )}
            <video
                ref={videoRef}
                src={src}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 z-10 pointer-events-none ${videoLoaded ? "opacity-100" : "opacity-0"}`}
                playsInline
                preload="metadata"
                muted
                onLoadedData={() => setVideoLoaded(true)}
                onError={() => {
                    setHasError(true);
                    setVideoLoaded(false);
                }}
            />
        </>
    );
}

