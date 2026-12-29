"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import { X, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import Loader from "@/components/ui/loader";
import type { MediaItem } from "../types";
import { formatBytes, formatDate } from "@/utils/format";

interface LightboxModalProps {
    item: MediaItem;
    onClose: () => void;
    onDelete?: (item: MediaItem) => void;
    showWatermark?: boolean; // If false, show non-watermarked (for artist's own work)
}

export default function LightboxModal({ item, onClose, onDelete, showWatermark = true }: LightboxModalProps) {
    const [currentAssetIndex, setCurrentAssetIndex] = useState(item.assetIndex || 0);
    const [isImageLoading, setIsImageLoading] = useState(true);
    const [isVideoLoading, setIsVideoLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Memoize assets array to prevent unnecessary re-renders
    const assets = useMemo(() => {
        if (item.allAssets && item.allAssets.length > 0) {
            return item.allAssets;
        }
        return [{
            type: item.type,
            url: item.url,
            watermarkedUrl: item.watermarkedUrl,
            thumbnailUrl: item.thumbnailUrl,
            mimeType: item.mimeType,
            width: item.width,
            height: item.height,
            sizeBytes: item.sizeBytes,
        }];
    }, [item.allAssets, item.type, item.url, item.watermarkedUrl, item.thumbnailUrl, item.mimeType, item.width, item.height, item.sizeBytes]);

    const hasMultipleAssets = useMemo(() => assets.length > 1, [assets.length]);

    // Memoize current asset
    const currentAsset = useMemo(() => assets[currentAssetIndex] || assets[0], [assets, currentAssetIndex]);
    const isVideo = useMemo(() =>
        currentAsset.type === 'video' || currentAsset.mimeType?.startsWith('video/'),
        [currentAsset.type, currentAsset.mimeType]
    );

    // Memoize display URL - currentAsset already depends on currentAssetIndex
    const displayUrl = useMemo(() => {
        if (!currentAsset) return '';
        if (showWatermark && currentAsset.watermarkedUrl) {
            return currentAsset.watermarkedUrl;
        }
        return currentAsset.url || currentAsset.watermarkedUrl || currentAsset.thumbnailUrl || '';
    }, [showWatermark, currentAsset]);

    // Reset to initial index when item changes
    useEffect(() => {
        const initialIndex = item.assetIndex !== undefined ? item.assetIndex : 0;
        setCurrentAssetIndex(initialIndex);
        setIsImageLoading(true);
        setIsVideoLoading(true);
        setImageError(false);
    }, [item.artworkId, item.assetIndex]);

    // Reset loading when asset index changes
    useEffect(() => {
        if (isVideo) {
            setIsVideoLoading(true);
            setIsImageLoading(false);
            // Reset video element when switching assets
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.currentTime = 0;
                // Only call load() if src has actually changed
                if (videoRef.current.src !== displayUrl) {
                    videoRef.current.load();
                }
            }
        } else {
            setIsImageLoading(true);
            setIsVideoLoading(false);
        }
        setImageError(false);

        // Clear any existing timeout
        if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
            loadingTimeoutRef.current = null;
        }

        // Check if image is already cached/loaded
        if (!isVideo && displayUrl) {
            const img = new window.Image();
            img.onload = () => {
                // Image is cached, hide loader immediately
                setIsImageLoading(false);
            };
            img.onerror = () => {
                // Image failed to load
                setIsImageLoading(false);
                setImageError(true);
            };
            img.src = displayUrl;

            // Safety timeout - hide loader after 3 seconds if still loading
            loadingTimeoutRef.current = setTimeout(() => {
                setIsImageLoading(false);
            }, 3000);
        }

        return () => {
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
                loadingTimeoutRef.current = null;
            }
        };
    }, [currentAssetIndex, isVideo, displayUrl]);

    // Handlers with useCallback to prevent re-renders
    const handlePrevious = useCallback(() => {
        setCurrentAssetIndex((prev) => (prev > 0 ? prev - 1 : assets.length - 1));
    }, [assets.length]);

    const handleNext = useCallback(() => {
        setCurrentAssetIndex((prev) => (prev < assets.length - 1 ? prev + 1 : 0));
    }, [assets.length]);

    const handleThumbnailClick = useCallback((index: number) => {
        setCurrentAssetIndex(index);
    }, []);

    // Image load handlers
    const handleImageLoad = useCallback(() => {
        // Use requestAnimationFrame to ensure DOM is updated
        requestAnimationFrame(() => {
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
                loadingTimeoutRef.current = null;
            }
            setIsImageLoading(false);
            setImageError(false);
        });
    }, []);

    const handleImageError = useCallback(() => {
        if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
            loadingTimeoutRef.current = null;
        }
        setIsImageLoading(false);
        setImageError(true);
    }, []);

    // Video load handlers
    const handleVideoLoad = useCallback(() => {
        setIsVideoLoading(false);
    }, []);

    const handleVideoError = useCallback(() => {
        setIsVideoLoading(false);
    }, []);

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft' && hasMultipleAssets) {
                e.preventDefault();
                handlePrevious();
            } else if (e.key === 'ArrowRight' && hasMultipleAssets) {
                e.preventDefault();
                handleNext();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [hasMultipleAssets, handlePrevious, handleNext, onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        const originalPaddingRight = document.body.style.paddingRight;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        document.body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.paddingRight = originalPaddingRight;
        };
    }, []);

    const handleUpdate = useCallback(() => {
        window.location.href = `/artist/upload?id=${item.artworkId}`;
    }, [item.artworkId]);

    const handleDelete = useCallback(() => {
        if (onDelete) {
            onDelete(item);
            onClose();
        }
    }, [onDelete, item, onClose]);

    // Get current asset info for display
    const currentAssetInfo = useMemo(() => ({
        sizeBytes: currentAsset.sizeBytes || item.sizeBytes,
        width: currentAsset.width || item.width,
        height: currentAsset.height || item.height,
        mimeType: currentAsset.mimeType || item.mimeType,
    }), [currentAsset, item]);

    // Memoize thumbnail URL getter
    const getThumbnailUrl = useCallback((asset: typeof currentAsset) => {
        return asset.thumbnailUrl || (showWatermark && asset.watermarkedUrl ? asset.watermarkedUrl : asset.url) || '';
    }, [showWatermark]);

    return (
        <div
            className="fixed inset-0 z-50 bg-overlay-dark flex items-center justify-center p-4 overflow-y-auto"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-4xl my-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute -top-2 -right-1 z-50 p-2  text-grey-700 hover:text-tangerine transition-colors "
                    aria-label="Close modal"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="bg-paper p-4 rounded-lg shadow-xl">
                    {/* Asset Display with Navigation */}
                    <div className="relative">
                        {/* Previous Button */}
                        {hasMultipleAssets && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handlePrevious();
                                }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-paper/95 hover:bg-paper backdrop-blur-sm rounded-full text-night-sky shadow-lg transition-all hover:scale-110 active:scale-95 border border-night-sky/10"
                                aria-label="Previous asset"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                        )}

                        {/* Current Asset */}
                        <div className="relative flex items-center justify-center min-h-[400px] max-h-[70vh] bg-night-sky/5 rounded-lg overflow-hidden">
                            {/* Loader */}
                            {(isImageLoading || isVideoLoading) && (
                                <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                                    <Loader size="lg" showText={false} />
                                </div>
                            )}

                            {/* Error State */}
                            {imageError && !isVideo && (
                                <div className="absolute inset-0 flex items-center justify-center z-10">
                                    <div className="text-center text-night-sky/60">
                                        <p className="text-sm">Failed to load image</p>
                                    </div>
                                </div>
                            )}

                            {/* Video */}
                            {isVideo ? (
                                <video
                                    key={`video-${currentAssetIndex}`}
                                    ref={videoRef}
                                    src={displayUrl}
                                    controls
                                    autoPlay
                                    muted
                                    className={`max-w-full max-h-[65vh] rounded object-contain transition-opacity duration-300 ${isVideoLoading ? 'opacity-0' : 'opacity-100'
                                        }`}
                                    onLoadedData={handleVideoLoad}
                                    onCanPlay={handleVideoLoad}
                                    onError={handleVideoError}
                                />
                            ) : (
                                <Image
                                    key={`image-${currentAssetIndex}`}
                                    ref={imageRef}
                                    src={displayUrl}
                                    alt={item.artworkTitle}
                                    width={currentAssetInfo.width || 1200}
                                    height={currentAssetInfo.height || 1200}
                                    className={`max-w-full max-h-[70vh] w-auto h-auto object-contain rounded transition-opacity duration-300 ${isImageLoading ? 'opacity-0' : 'opacity-100'
                                        }`}
                                    unoptimized={displayUrl.startsWith('http')}
                                    priority
                                    onLoadingComplete={(img) => {
                                        // Ensure image is actually loaded
                                        if (img.naturalWidth > 0 && img.complete) {
                                            handleImageLoad();
                                        }
                                    }}
                                    onLoad={(e) => {
                                        const img = e.currentTarget;
                                        if (img.complete && img.naturalWidth > 0) {
                                            handleImageLoad();
                                        }
                                    }}
                                    onError={handleImageError}
                                />
                            )}
                        </div>

                        {/* Next Button */}
                        {hasMultipleAssets && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleNext();
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-paper/95 hover:bg-paper backdrop-blur-sm rounded-full text-night-sky shadow-lg transition-all hover:scale-110 active:scale-95 border border-night-sky/10"
                                aria-label="Next asset"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>
                        )}
                    </div>

                    {/* Thumbnail Strip */}
                    {hasMultipleAssets && (
                        <div className="mt-4 pb-2">
                            <div className="flex gap-3 overflow-x-auto scrollbar-hide px-1 py-2">
                                {assets.map((asset, index) => {
                                    const thumbUrl = getThumbnailUrl(asset);
                                    const isActive = index === currentAssetIndex;
                                    const isThumbVideo = asset.type === 'video' || asset.mimeType?.startsWith('video/');

                                    return (
                                        <button
                                            key={`${item.artworkId}-thumb-${index}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleThumbnailClick(index);
                                            }}
                                            className={`relative flex-shrink-0 rounded-md transition-all duration-200 ${isActive
                                                ? 'ring-2 ring-tangerine ring-offset-2 ring-offset-paper'
                                                : 'ring-2 ring-transparent hover:ring-night-sky/20 opacity-70 hover:opacity-100'
                                                }`}
                                            style={{
                                                width: isActive ? '88px' : '80px',
                                                height: isActive ? '88px' : '80px',
                                            }}
                                            aria-label={`View asset ${index + 1}`}
                                        >
                                            <div className="relative w-full h-full rounded-md overflow-hidden">
                                                {isThumbVideo ? (
                                                    <div className="relative w-full h-full bg-night-sky/10 flex items-center justify-center">
                                                        <video
                                                            src={thumbUrl}
                                                            className="w-full h-full object-cover"
                                                            muted
                                                            playsInline
                                                            preload="metadata"
                                                        />
                                                        <div className="absolute inset-0 flex items-center justify-center">
                                                            <div className="w-4 h-4 bg-night-sky/70 rounded-full flex items-center justify-center">
                                                                <div className="w-0 h-0 border-l-[6px] border-l-white border-y-[4px] border-y-transparent ml-0.5" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <Image
                                                        src={thumbUrl}
                                                        alt={`Thumbnail ${index + 1}`}
                                                        fill
                                                        className="object-cover"
                                                        unoptimized={thumbUrl.startsWith('http')}
                                                        sizes="80px"
                                                    />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Artwork Info */}
                    <div className="mt-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-night-sky">{item.artworkTitle}</h3>
                            {hasMultipleAssets && (
                                <span className="text-sm text-night-sky/70">
                                    {currentAssetIndex + 1} of {assets.length}
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-night-sky/70">
                            <span>Status: <Badge variant="default">{item.artworkStatus}</Badge></span>
                            {currentAssetInfo.sizeBytes && (
                                <span>Size: {formatBytes(currentAssetInfo.sizeBytes)}</span>
                            )}
                            {currentAssetInfo.width && currentAssetInfo.height && (
                                <span>Dimensions: {currentAssetInfo.width}×{currentAssetInfo.height}</span>
                            )}
                            {currentAssetInfo.mimeType && (
                                <span>Type: {currentAssetInfo.mimeType}</span>
                            )}
                            {item.createdAt && (
                                <span>Uploaded: {formatDate(item.createdAt)}</span>
                            )}
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleUpdate}
                            >
                                <Pencil className="w-4 h-4 mr-2" />
                                Update
                            </Button>
                            {onDelete && (
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={handleDelete}
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
