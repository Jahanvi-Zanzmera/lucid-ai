
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import Loader from "@/components/ui/loader";
import { formatBytes, formatDate } from "@/utils/format";

interface ArtworkAsset {
    type?: 'image' | 'video';
    url?: string;
    watermarkedUrl?: string;
    thumbnailUrl?: string;
    mimeType?: string;
    width?: number;
    height?: number;
    sizeBytes?: number;
    originalFilename?: string;
}

interface License {
    id: string;
    name: string;
    licenseType: string;
    currency: string;
    price: number;
    isPerpetual: boolean;
    durationYears?: number;
    maxCopies: number;
    usageRights: string[];
    restrictions: string[];
}

interface ArtworkLightboxModalProps {
    artwork: {
        id: string;
        title: string;
        description?: string;
        status?: string;
        createdAt?: string;
        assets: ArtworkAsset[];
        primaryAssetIndex?: number;
        licenses?: License[];
    };
    onClose: () => void;
    showWatermark?: boolean;
    onUpdate?: (artworkId: string) => void;
    onDelete?: (artworkId: string, artworkTitle: string) => void;
    isOtherArtist?: boolean;
}

export function ArtworkLightboxModal({
    artwork,
    onClose,
    showWatermark = false,
    onUpdate,
    onDelete,
    isOtherArtist = false
}: ArtworkLightboxModalProps) {
    const [currentAssetIndex, setCurrentAssetIndex] = useState(artwork.primaryAssetIndex || 0);
    const [isImageLoading, setIsImageLoading] = useState(true);
    const [isVideoLoading, setIsVideoLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Memoize assets array to prevent unnecessary re-renders
    const assets = useMemo(() => artwork.assets || [], [artwork.assets]);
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

    // Reset to primary asset index when artwork changes
    useEffect(() => {
        const primaryIndex = artwork.primaryAssetIndex ?? 0;
        setCurrentAssetIndex(primaryIndex);
        setIsImageLoading(true);
        setIsVideoLoading(true);
        setImageError(false);
    }, [artwork.id, artwork.primaryAssetIndex]);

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
    // Prevent body scroll when modal is open - Robust implementation matching image-lightbox.tsx
    useEffect(() => {
        // Prevent scrolling on body and html
        const originalBodyOverflow = document.body.style.overflow;
        const originalHtmlOverflow = document.documentElement.style.overflow;
        const originalBodyPosition = document.body.style.position;
        const originalBodyWidth = document.body.style.width;
        const originalBodyHeight = document.body.style.height;
        // Also capture padding right to prevent layout shift
        const originalPaddingRight = document.body.style.paddingRight;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";
        document.body.style.position = "fixed";
        document.body.style.width = "100%";
        document.body.style.height = "100%";

        // Add padding to prevent layout shift when scrollbar disappears
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        const preventTouchScroll = (e: TouchEvent) => {
            // Only prevent if the target isn't inside our scrollable modal content
            // However, since we're using fixed position on body, native scroll is already disabled
            // We might not need to aggressively prevent default unless we want to stop 'rubber banding'
        };

        const preventWheelScroll = (e: WheelEvent) => {
            // Similar to touch, fixed body handles most of this
        };

        // We can add listeners if needed, but the CSS changes above are usually sufficient 
        // for disabling the main scrollbar.
        // image-lightbox.tsx adds these Listeners:
        // document.addEventListener("touchmove", preventTouchScroll, { passive: false });
        // document.addEventListener("wheel", preventWheelScroll, { passive: false });

        return () => {
            document.body.style.overflow = originalBodyOverflow;
            document.documentElement.style.overflow = originalHtmlOverflow;
            document.body.style.position = originalBodyPosition;
            document.body.style.width = originalBodyWidth;
            document.body.style.height = originalBodyHeight;
            document.body.style.paddingRight = originalPaddingRight;

            // document.removeEventListener("touchmove", preventTouchScroll);
            // document.removeEventListener("wheel", preventWheelScroll);
        };
    }, []);

    if (assets.length === 0) return null;

    return (
        <div
            className="fixed inset-0 bg-overlay-dark flex items-center justify-center p-4 "
            onClick={onClose}
            style={{ zIndex: 99999 }}
        >
            <div
                className="relative w-full max-w-4xl max-h-full flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute -top-10 right-0 z-50 p-2 text-white hover:text-tangerine transition-colors bg-night-sky/50 rounded-full backdrop-blur-sm"
                    aria-label="Close modal"
                >
                    <X className="w-6 h-6" />
                </button>

                <div
                    className="bg-paper p-4 rounded-lg shadow-xl overflow-y-auto max-h-[85vh] overscroll-contain touch-pan-y"
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                >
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
                                    <Loader size="lg" />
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
                                    className={`max-w-full max-h-[70vh] w-auto h-auto rounded object-contain transition-opacity duration-300 ${isVideoLoading ? 'opacity-0' : 'opacity-100'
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
                                    alt={artwork.title}
                                    width={currentAsset.width || 1200}
                                    height={currentAsset.height || 1200}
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
                                    const thumbUrl = asset.thumbnailUrl ||
                                        (showWatermark && asset.watermarkedUrl ? asset.watermarkedUrl : asset.url) || '';
                                    const isActive = index === currentAssetIndex;
                                    const isThumbVideo = asset.type === 'video' || asset.mimeType?.startsWith('video/');

                                    return (
                                        <button
                                            key={`${artwork.id}-thumb-${index}`}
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
                            <h3 className="font-semibold text-night-sky">{artwork.title}</h3>
                            {hasMultipleAssets && (
                                <span className="text-sm text-night-sky/70">
                                    {currentAssetIndex + 1} of {assets.length}
                                </span>
                            )}
                        </div>

                        {/* Artwork Description */}
                        {artwork.description && (
                            <div className="text-sm text-night-sky/80 leading-relaxed">
                                <p className="whitespace-pre-wrap">{artwork.description}</p>
                            </div>
                        )}

                        <div className="flex flex-wrap gap-4 text-sm text-night-sky/70">
                            {artwork.status && (
                                <span>Status: <Badge variant="default">{artwork.status}</Badge></span>
                            )}
                            {currentAsset.sizeBytes && (
                                <span>Size: {formatBytes(currentAsset.sizeBytes)}</span>
                            )}
                            {currentAsset.width && currentAsset.height && (
                                <span>Dimensions: {currentAsset.width}×{currentAsset.height}</span>
                            )}
                            {currentAsset.mimeType && (
                                <span>Type: {currentAsset.mimeType}</span>
                            )}
                            {artwork.createdAt && (
                                <span>Uploaded: {formatDate(artwork.createdAt)}</span>
                            )}
                        </div>

                        {/* License Options */}
                        {artwork.licenses && artwork.licenses.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-night-sky/10">
                                <h4 className="text-sm font-semibold text-night-sky mb-3">Available Licenses</h4>
                                <div className="grid grid-cols-1 gap-3">
                                    {[...artwork.licenses]
                                        .sort((a, b) => {
                                            // Sort order: personal -> editorial -> commercial
                                            const order: Record<string, number> = {
                                                'personal': 1,
                                                'editorial': 2,
                                                'non-exclusive commercial': 3,
                                                'commercial': 3,
                                            };
                                            const aOrder = order[a.licenseType.toLowerCase()] || 999;
                                            const bOrder = order[b.licenseType.toLowerCase()] || 999;
                                            return aOrder - bOrder;
                                        })
                                        .map((license) => (
                                            <div
                                                key={license.id}
                                                className="border border-night-sky/10 rounded-md p-3 bg-paper"
                                            >
                                                <div className="flex items-start gap-3 mb-3">
                                                    <div className="flex-1">
                                                        <h5 className="font-semibold text-night-sky text-sm">
                                                            {license.name}
                                                        </h5>
                                                        <p className="text-xs text-night-sky/60 mt-0.5 capitalize">
                                                            {license.licenseType}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-mercury text-night-sky/70 font-medium">
                                                        {license.currency} {license.price.toFixed(2)}
                                                    </span>
                                                </div>

                                                <div className="space-y-2.5 pt-3 border-t border-night-sky/10">
                                                    {license.isPerpetual !== undefined && (
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-0.5">Duration</div>
                                                                <div className="text-xs font-semibold text-night-sky">
                                                                    {license.isPerpetual ? 'Perpetual' : `${license.durationYears} year${license.durationYears !== 1 ? 's' : ''}`}
                                                                </div>
                                                            </div>
                                                            {license.maxCopies && license.maxCopies > 0 && (
                                                                <div>
                                                                    <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-0.5">Max Copies</div>
                                                                    <div className="text-xs font-semibold text-night-sky">
                                                                        {license.maxCopies === 999999 ? 'Unlimited' : license.maxCopies.toLocaleString()}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {license.usageRights && license.usageRights.length > 0 && (
                                                        <div>
                                                            <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-1">Usage Rights</div>
                                                            <div className="flex flex-wrap gap-1">
                                                                {license.usageRights.slice(0, 6).map((right, idx) => (
                                                                    <span
                                                                        key={idx}
                                                                        className="inline-flex items-center px-1.5 py-0.5 rounded bg-tangerine/10 text-tangerine text-[10px] font-medium"
                                                                    >
                                                                        {right}
                                                                    </span>
                                                                ))}
                                                                {license.usageRights.length > 6 && (
                                                                    <span className="text-[10px] text-night-sky/50">
                                                                        +{license.usageRights.length - 6} more
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {license.restrictions && license.restrictions.length > 0 && (
                                                        <div>
                                                            <div className="text-[10px] font-medium text-night-sky/50 uppercase tracking-wide mb-1">Restrictions</div>
                                                            <div className="flex flex-wrap gap-1">
                                                                {license.restrictions.slice(0, 6).map((restriction, idx) => {
                                                                    const formatted = restriction.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                                                                    return (
                                                                        <span
                                                                            key={idx}
                                                                            className="inline-flex items-center px-1.5 py-0.5 rounded border border-night-sky/20 bg-night-sky/5 text-night-sky/70 text-[10px] font-medium"
                                                                        >
                                                                            {formatted}
                                                                        </span>
                                                                    );
                                                                })}
                                                                {license.restrictions.length > 6 && (
                                                                    <span className="text-[10px] text-night-sky/50">
                                                                        +{license.restrictions.length - 6} more
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Update/Delete Buttons - Only show for own artworks */}
                    {!isOtherArtist && (onUpdate || onDelete) && (
                        <div className="mt-6 flex gap-3 justify-end border-t border-night-sky/10 pt-4">
                            {onUpdate && (
                                <Button
                                    variant="primary"
                                    size="md"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onUpdate(artwork.id);
                                    }}
                                    className="px-4 py-2"
                                >
                                    Update
                                </Button>
                            )}
                            {onDelete && (
                                <Button
                                    variant="tangerine"
                                    size="md"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(artwork.id, artwork.title);
                                    }}
                                    className="px-4 py-2"
                                >
                                    Delete
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
