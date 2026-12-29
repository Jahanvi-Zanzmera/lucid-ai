/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useOrderHistory } from "@/hooks/query/use-order-history";
import { useSalesHistory } from "@/hooks/query/use-sales-history";
import Loader from "@/components/ui/loader";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { orderApi } from "@/api/buyer";
import { artistApi } from "@/api/artist";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface InvoiceListProps {
    type: "buyer" | "artist";
    userRole?: string;
}

export default function InvoiceList({ type, userRole }: InvoiceListProps) {
    const [page, setPage] = useState(1);
    const limit = 20;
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

    // Filter only completed orders (invoices are only available for completed orders)
    const completedItems = items.filter((item: any) => item.status === "completed");

    const formatCurrency = (amount: number, currency: string = "USD") => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
        }).format(amount / 100); // Convert from cents
    };

    const isVideo = (item: any): boolean => {
        // Check explicit type first
        if (item.artworkType === 'video') return true;
        // Check mimeType
        if (item.artworkMimeType?.startsWith('video/')) return true;
        // Fallback: check URL extension
        const url = item.artworkImage || '';
        const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v', '.ogg'];
        return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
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
            toast.success("Invoice downloaded successfully");
        } catch (error: any) {
            console.error('Invoice download error:', error);

            toast.error("Failed to download invoice");
        } finally {
            setDownloadingInvoiceId(null);
        }
    };

    // Generate invoice number (format: INV-YYYYMMDD-ORDERID)
    const generateInvoiceNumber = (orderId: string, date: string) => {
        const orderDate = new Date(date);
        const dateStr = format(orderDate, 'yyyyMMdd');
        const orderIdShort = orderId.slice(-8).toUpperCase();
        return `INV-${dateStr}-${orderIdShort}`;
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
                Failed to load invoices. Please try again.
                {process.env.NODE_ENV === 'development' && (
                    <div className="mt-2 text-xs">
                        Error: {error.message || String(error)}
                    </div>
                )}
            </div>
        );
    }

    // Show empty state if no completed orders
    if (data && completedItems.length === 0) {
        return (
            <div className="text-center py-20">
                <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <p className="text-gray-600 text-lg mb-2">
                    No invoices available
                </p>
                <p className="text-gray-500 text-sm">
                    Invoices are generated for completed {type === "buyer" ? "orders" : "sales"}.
                </p>
            </div>
        );
    }

    // If data is not yet available
    if (!data) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {completedItems.map((item: any) => {
                const invoiceNumber = generateInvoiceNumber(item.id, type === "buyer" ? item.purchasedAt : item.soldAt);
                const invoiceDate = format(
                    new Date(type === "buyer" ? item.purchasedAt : item.soldAt),
                    "MMM d, yyyy"
                );

                return (
                    <div
                        key={item.id}
                        className="bg-paper border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                    >
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Artwork Image/Video */}
                            <Link
                                href={type === "buyer" ? `/buyer/artwork/${item.artworkId}` : `/artist/artwork/${item.artworkId}`}
                                className="flex-shrink-0 w-full md:w-32 h-32 relative rounded-lg overflow-hidden bg-gray-100"
                            >
                                {item.artworkImage ? (
                                    isVideo(item) ? (
                                        <video
                                            src={item.artworkImage}
                                            className="w-full h-full object-cover"
                                            muted
                                            playsInline
                                            preload="metadata"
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
                                        No media
                                    </div>
                                )}
                            </Link>

                            {/* Invoice Details */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-night-sky mb-1">
                                            Invoice #{invoiceNumber}
                                        </h3>
                                        <Link
                                            href={type === "buyer" ? `/buyer/artwork/${item.artworkId}` : `/artist/artwork/${item.artworkId}`}
                                            className="text-base font-medium text-night-sky hover:text-tangerine transition-colors"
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
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-night-sky">
                                            {formatCurrency(item.amount, item.currency)}
                                        </p>
                                        {type === "artist" && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Net Amount
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <p className="text-xs text-gray-600 uppercase tracking-wide">Invoice Date</p>
                                        <p className="text-sm font-medium text-night-sky mt-1">
                                            {invoiceDate}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-600 uppercase tracking-wide">Order Date</p>
                                        <p className="text-sm font-medium text-night-sky mt-1">
                                            {format(
                                                new Date(type === "buyer" ? item.purchasedAt : item.soldAt),
                                                "MMM d, yyyy 'at' h:mm a"
                                            )}
                                        </p>
                                    </div>
                                    {item.licenseAssignment && (
                                        <>
                                            <div>
                                                <p className="text-xs text-gray-600 uppercase tracking-wide">License Type</p>
                                                <p className="text-sm font-medium text-night-sky mt-1">
                                                    {item.licenseAssignment.licenseType}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-600 uppercase tracking-wide">Payment Method</p>
                                                <p className="text-sm font-medium text-night-sky mt-1">
                                                    {item.provider}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Download Button */}
                                <div className="mt-4 pt-4 border-t border-gray-200">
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
                                                <FileText className="mr-2 h-4 w-4" />
                                                Download Invoice PDF
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, pagination.total)} of{" "}
                        {pagination.total} invoices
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

