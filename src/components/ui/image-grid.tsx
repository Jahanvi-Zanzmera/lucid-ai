"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Heart, Play } from "lucide-react";
import { toast } from "sonner";
import { commonApi } from "@/api/common";
import { sampleImages } from "./image-grid.data";
import { useAuth } from "@/store/providers/auth-provider";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { AssetCountBadge } from "@/components/ui/asset-count-badge";

// Utility function to check if a URL is a video
function isVideoUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv', '.m4v', '.3gp', '.ogv'];
    try {
        // Use URL parsing to get the pathname and check extension properly
        const urlObj = new URL(url);
        const pathname = urlObj.pathname.toLowerCase();
        // Check if pathname ends with a video extension (not just contains it)
        return videoExtensions.some(ext => pathname.endsWith(ext));
    } catch {
        // If URL parsing fails, fallback to simple check but be more careful
        const lowerUrl = url.toLowerCase();
        // Check if it ends with extension or has extension before query params
        return videoExtensions.some(ext => {
            const extIndex = lowerUrl.indexOf(ext);
            if (extIndex === -1) return false;
            // Check if extension is at the end or followed by ? or #
            const afterExt = lowerUrl[extIndex + ext.length];
            return !afterExt || afterExt === '?' || afterExt === '#';
        });
    }
}

type ImageGridProps = {
    images?: string[];
    artworkIds?: string[];
    isInLightbox?: boolean[]; // Array indicating which artworks are in lightbox
    assetCounts?: number[]; // Array indicating asset count for each artwork
    className?: string;
    onRemove?: (artworkId: string) => void; // Callback when item is removed from lightbox
};

export default function ImageGrid({ images, artworkIds, isInLightbox, assetCounts, className = "", onRemove }: ImageGridProps) {
    const { currentUser, isAuthenticated } = useAuth();
    const router = useRouter();
    const imageData = images && images.length > 0 ? images : sampleImages;

    // Validate array lengths match and ensure unique keys
    const validatedData = useMemo(() => {

        const validImages: string[] = [];
        const validArtworkIds: string[] = [];
        const validIsInLightbox: boolean[] = [];
        const validAssetCounts: number[] = [];
        const seenKeys = new Set<string>(); // Track seen keys to ensure uniqueness

        imageData.forEach((img, idx) => {
            // Only include items that have valid image URL
            if (img && typeof img === 'string' && img.trim()) {
                const artworkId = artworkIds && idx < artworkIds.length ? artworkIds[idx] : undefined;

                // Generate a unique key for this item
                // Use artworkId + index to ensure uniqueness even if same artwork appears multiple times
                const uniqueKey = artworkId
                    ? `${artworkId}-${idx}`
                    : `${img}-${idx}`;

                // Skip if we've already seen this exact combination (shouldn't happen, but safety check)
                if (seenKeys.has(uniqueKey)) {
                    return; // Skip duplicate entries
                }
                seenKeys.add(uniqueKey);

                validImages.push(img);
                // Only add artworkId if arrays are aligned and have valid data
                if (artworkId) {
                    validArtworkIds.push(artworkId);
                    // Only add isInLightbox if arrays are aligned
                    if (isInLightbox && idx < isInLightbox.length) {
                        validIsInLightbox.push(isInLightbox[idx]);
                    } else {
                        validIsInLightbox.push(false);
                    }
                    // Only add assetCount if arrays are aligned
                    if (assetCounts && idx < assetCounts.length) {
                        validAssetCounts.push(assetCounts[idx]);
                    } else {
                        validAssetCounts.push(1); // Default to 1 if not provided
                    }
                } else {
                    // If no artworkId, still track lightbox state if available
                    if (isInLightbox && idx < isInLightbox.length) {
                        validIsInLightbox.push(isInLightbox[idx]);
                    } else {
                        validIsInLightbox.push(false);
                    }
                    // Default asset count to 1 if no artworkId
                    validAssetCounts.push(1);
                }
            }
        });

        const result = {
            images: validImages,
            artworkIds: validArtworkIds.length > 0 ? validArtworkIds : undefined,
            isInLightbox: validIsInLightbox.length > 0 ? validIsInLightbox : undefined,
            assetCounts: validAssetCounts.length > 0 ? validAssetCounts : undefined,
        };

        return result;
    }, [imageData, artworkIds, isInLightbox, assetCounts]);

    // Use artworkId as key instead of index for more reliable state management
    const [likedArtworkIds, setLikedArtworkIds] = useState<Set<string>>(() => {
        const initialSet = new Set<string>();

        if (validatedData.artworkIds && validatedData.isInLightbox) {
            validatedData.artworkIds.forEach((artworkId, idx) => {
                if (validatedData.isInLightbox && validatedData.isInLightbox[idx] && artworkId) {
                    initialSet.add(artworkId);
                }
            });
        }
        return initialSet;
    });

    // Masonry Layout State
    const [columnCount, setColumnCount] = useState(0);

    // Initial column calculation and resize listener
    useEffect(() => {
        const calculateColumns = () => {
            const width = window.innerWidth;
            if (width >= 1280) return 4; // xl
            if (width >= 1024) return 3; // lg
            if (width >= 640) return 2;  // sm
            return 1;
        };

        // Set initial columns
        setColumnCount(calculateColumns());

        // Debounced resize handler
        let timeoutId: NodeJS.Timeout;
        const handleResize = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                setColumnCount(calculateColumns());
            }, 100);
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            clearTimeout(timeoutId);
        };
    }, []);


    // Sync likedArtworkIds with isInLightbox prop changes
    useEffect(() => {

        if (validatedData.artworkIds && validatedData.isInLightbox) {
            const newLikedSet = new Set<string>();
            validatedData.artworkIds.forEach((artworkId, idx) => {
                const isInLightbox = validatedData.isInLightbox && validatedData.isInLightbox[idx];

                if (isInLightbox && artworkId) {
                    newLikedSet.add(artworkId);
                }
            });
            setLikedArtworkIds(newLikedSet);
        } else {
            // console.log("[ImageGrid] Missing data for sync - artworkIds:", !!validatedData.artworkIds, "isInLightbox:", !!validatedData.isInLightbox);
        }
    }, [validatedData.artworkIds, validatedData.isInLightbox]);

    const [loadingStates, setLoadingStates] = useState<Set<string>>(new Set());
    const loadingStatesRef = useRef<Set<string>>(new Set());
    const likedArtworkIdsRef = useRef<Set<string>>(new Set());

    // Keep refs in sync with state
    useEffect(() => {
        loadingStatesRef.current = loadingStates;
    }, [loadingStates]);

    useEffect(() => {
        likedArtworkIdsRef.current = likedArtworkIds;
    }, [likedArtworkIds]);

    // Get user role with fallback to localStorage and default to buyer
    const userRole = useMemo(() => {
        if (typeof window !== "undefined") {
            try {
                const storedRole = localStorage.getItem("userRole");
                if (storedRole === "admin" || storedRole === "artist" || storedRole === "buyer") {
                    return storedRole;
                }
            } catch (error) {
                // localStorage might not be available (SSR, private browsing, etc.)
                console.warn("Failed to access localStorage:", error);
            }
        }
        return currentUser?.role || "buyer";
    }, [currentUser?.role]);

    const toggleLike = useCallback(async (e: React.MouseEvent, artworkId: string) => {
        e.preventDefault();
        e.stopPropagation();

        if (!artworkId || typeof artworkId !== 'string') {
            toast.error("Cannot add to Favorites", {
                description: "Artwork ID not available"
            });
            return;
        }

        if (!isAuthenticated) {
            const nextPath = typeof window !== "undefined"
                ? window.location.pathname + window.location.search
                : "/buyer/dashboard";

            toast("Sign in required", {
                description: "Log in to save artworks to your favorites.",
                action: {
                    label: "Sign in",
                    onClick: () => router.push(`/signin?next=${encodeURIComponent(nextPath)}`),
                },
            });
            return;
        }

        // Check if already processing using ref
        if (loadingStatesRef.current.has(artworkId)) {
            return; // Already processing, exit early
        }

        // Get current liked state from ref
        const isCurrentlyLiked = likedArtworkIdsRef.current.has(artworkId);

        // Set loading state
        setLoadingStates(prev => new Set(prev).add(artworkId));

        try {
            if (isCurrentlyLiked) {
                // Remove from lightbox
                await commonApi.removeFromLightbox({ artworkId });

                setLikedArtworkIds(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(artworkId);
                    return newSet;
                });

                toast.success("Removed from Favorites", {
                    description: "Artwork has been removed from your collection"
                });

                // Call onRemove callback if provided (for favorites page)
                if (onRemove) {
                    onRemove(artworkId);
                }
            } else {
                // Add to lightbox
                await commonApi.addToLightbox({ artworkId });

                setLikedArtworkIds(prev => {
                    const newSet = new Set(prev);
                    newSet.add(artworkId);
                    return newSet;
                });

                toast.success("Added to Favorites", {
                    description: "Artwork has been saved to your collection"
                });
            }
        } catch (error: unknown) {
            console.error("Error toggling lightbox:", error);

            const errorMessage = (error as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message
                || (error as { message?: string })?.message
                || "Something went wrong";

            toast.error(isCurrentlyLiked ? "Failed to remove" : "Failed to add", {
                description: errorMessage
            });
        } finally {
            // Remove loading state
            setLoadingStates(prev => {
                const newSet = new Set(prev);
                newSet.delete(artworkId);
                return newSet;
            });
        }
    }, [isAuthenticated, router, onRemove]);

    // Distribute items into columns
    const columns = useMemo(() => {
        if (columnCount === 0) return [];

        const cols: Array<Array<React.ReactNode>> = Array.from({ length: columnCount }, () => []);

        validatedData.images.forEach((src, idx) => {
            const artworkId = validatedData.artworkIds?.[idx];
            const isLiked = artworkId ? likedArtworkIds.has(artworkId) : false;
            const isLoading = artworkId ? loadingStates.has(artworkId) : false;
            const assetCount = validatedData.assetCounts?.[idx] ?? 1;

            // If we have artworkIds, use them for links based on user role, otherwise use the image URL
            const linkDestination = artworkId
                ? `/${userRole}/artwork/${artworkId}`
                : src;

            // Generate stable and unique key
            const itemKey = artworkId
                ? `artwork-${artworkId}-${idx}`
                : `image-${src}-${idx}`;

            // Distribute to column index
            const columnIndex = idx % columnCount;

            cols[columnIndex].push(
                <div key={itemKey} className="mb-4">
                    <ImageGridItem
                        src={src}
                        idx={idx}
                        artworkId={artworkId}
                        linkDestination={linkDestination}
                        isLiked={isLiked}
                        isLoading={isLoading}
                        onToggleLike={toggleLike}
                        hasArtworkId={!!artworkId}
                        assetCount={assetCount}
                    />
                </div>
            );
        });

        return cols;
    }, [validatedData, likedArtworkIds, loadingStates, userRole, toggleLike, columnCount]);

    // Use a skeleton loading state for hydration/initial load
    if (columnCount === 0) {
        return (
            <div className={`w-full bg-paper ${className}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                        <div key={i} className="aspect-[3/4] bg-night-sky/5 animate-pulse rounded-sm" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className={`w-full bg-paper ${className}`}>
            <div className="flex gap-4 items-start w-full">
                {columns.map((colItems, i) => (
                    <div key={i} className="flex-1 flex flex-col min-w-0">
                        {colItems}
                    </div>
                ))}
            </div>
        </div>
    );
}

// Individual image item component with animations
type ImageGridItemProps = {
    src: string;
    idx: number;
    artworkId?: string;
    linkDestination: string;
    isLiked: boolean;
    isLoading: boolean;
    onToggleLike: (e: React.MouseEvent, artworkId: string) => void;
    hasArtworkId: boolean;
    assetCount?: number;
};

function ImageGridItem({
    src,
    idx,
    artworkId,
    linkDestination,
    isLiked,
    isLoading,
    onToggleLike,
    hasArtworkId,
    assetCount = 1,
}: ImageGridItemProps) {

    const ref = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    // More aggressive lazy loading - only load when closer to viewport
    // Priority loading for first 6 items (above fold)
    const isPriority = idx < 6;
    const isInView = useInView(ref, {
        once: true,
        margin: isPriority ? "200px" : "100px", // Larger margin for priority items
        amount: 0.1 // Start loading when 10% visible
    });
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    // Fallback to regular img tag if Next.js Image fails
    const [useFallback, setUseFallback] = useState(false);
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [videoError, setVideoError] = useState(false);
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const retryCountRef = useRef(0);
    const maxRetries = 3;

    const isVideo = isVideoUrl(src);
    const hasArtworkLink = !!artworkId;

    // Reset loading states when src changes
    useEffect(() => {
        setImageLoaded(false);
        setImageError(false);
        setUseFallback(false);
        setVideoLoaded(false);
        setVideoError(false);
        setIsVideoPlaying(false);
        retryCountRef.current = 0; // Reset retry count when src changes
    }, [src]);

    // Cleanup video on unmount
    useEffect(() => {
        const videoElement = videoRef.current;
        return () => {
            if (videoElement) {
                videoElement.pause();
                videoElement.src = '';
                videoElement.load();
            }
        };
    }, []);

    // Handle video play/pause on hover
    const handleVideoMouseEnter = () => {
        if (videoRef.current && isVideo && videoLoaded) {
            videoRef.current.play().catch(() => {
                // Ignore autoplay errors
            });
            setIsVideoPlaying(true);
        }
    };

    const handleVideoMouseLeave = () => {
        if (videoRef.current && isVideo) {
            videoRef.current.pause();
            setIsVideoPlaying(false);
        }
    };

    // Generate a simple blur placeholder (base64 encoded 1x1 transparent pixel)
    const blurDataURL = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q==";

    // Common content for both Link and anchor tag
    const mediaContent = (
        <div className="relative w-full overflow-hidden border border-night-sky/20 bg-paper">
            {/* Asset count badge */}
            <AssetCountBadge count={assetCount} />
            {/* Loading skeleton/placeholder */}
            {((!imageLoaded && !imageError && !isVideo) || (!videoLoaded && !videoError && isVideo)) && (
                <motion.div
                    initial={{ opacity: 1 }}
                    animate={{ opacity: (isVideo ? videoLoaded : imageLoaded) ? 0 : 1 }}
                    transition={{ duration: 0.3 }}
                    className={`bg-gradient-to-br from-night-sky/10 via-night-sky/5 to-paper ${isVideo ? "relative w-full" : "absolute inset-0"}`}
                    style={{ paddingTop: isVideo ? '133%' : 0 }} // Placeholder aspect ratio (3:4) for videos
                >
                    <motion.div
                        animate={{
                            backgroundPosition: ["0% 0%", "100% 100%"],
                        }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent bg-[length:200%_200%]"
                    />
                </motion.div>
            )}

            {/* Video rendering - Only load when in view */}
            {isVideo && isInView && (
                <motion.div
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{
                        opacity: videoLoaded ? 1 : 0,
                        scale: videoLoaded ? 1 : 1.05,
                    }}
                    transition={{
                        duration: 0.4,
                        ease: "easeOut",
                    }}
                    className={`w-full ${videoLoaded ? "relative" : "absolute inset-0"}`}
                >
                    <video
                        ref={videoRef}
                        src={src}
                        className="w-full h-auto object-cover block"
                        playsInline
                        preload={isPriority ? "metadata" : "none"} // Only preload metadata for priority items
                        muted
                        loop
                        onLoadedData={() => {
                            setVideoLoaded(true);
                            setVideoError(false);
                            retryCountRef.current = 0; // Reset retry count on success
                        }}
                        onError={() => {
                            if (retryCountRef.current < maxRetries) {
                                retryCountRef.current += 1;
                                // Retry with exponential backoff
                                setTimeout(() => {
                                    if (videoRef.current) {
                                        videoRef.current.load();
                                    }
                                }, Math.pow(2, retryCountRef.current) * 1000);
                            } else {
                                setVideoError(true);
                                setVideoLoaded(true);
                            }
                        }}
                    />
                    {/* Video play indicator */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 transition-opacity duration-200"
                        style={{ opacity: videoLoaded && !isVideoPlaying ? 1 : 0 }}
                    >
                        <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center transform scale-100 peer-hover:scale-110 transition-transform">
                            <Play className="w-6 h-6 text-white fill-white ml-1" />
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Image rendering - Try Next.js Image first, fallback to regular img if it fails */}
            {!isVideo && !imageError && (
                <motion.div
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{
                        opacity: imageLoaded ? 1 : 0,
                        scale: imageLoaded ? 1 : 1.05,
                    }}
                    transition={{
                        duration: 0.4,
                        ease: "easeOut",
                    }}
                    className="relative w-full"
                >
                    {!useFallback ? (
                        <Image
                            src={src}
                            alt="gallery item"
                            width={800}
                            height={1067}
                            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            quality={isPriority ? 75 : 50}
                            priority={isPriority}
                            loading={isPriority ? "eager" : "lazy"}
                            placeholder="blur"
                            blurDataURL={blurDataURL}
                            onLoad={() => {
                                setImageLoaded(true);
                                setImageError(false);
                                retryCountRef.current = 0;
                            }}
                            onError={() => {
                                if (retryCountRef.current < maxRetries) {
                                    retryCountRef.current += 1;
                                    setTimeout(() => {
                                        setUseFallback(true);
                                        setTimeout(() => {
                                            setUseFallback(false);
                                        }, 100);
                                    }, Math.pow(2, retryCountRef.current) * 1000);
                                } else {
                                    setUseFallback(true);
                                    setImageLoaded(false);
                                }
                            }}
                            className="w-full h-auto object-cover block"
                            unoptimized={src.startsWith('http') && !src.includes('images.unsplash.com')}
                            style={{ width: "100%", height: "auto" }}
                        />
                    ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={src}
                            alt="gallery item"
                            onLoad={() => {
                                setImageLoaded(true);
                                setImageError(false);
                                retryCountRef.current = 0;
                            }}
                            onError={() => {
                                if (retryCountRef.current < maxRetries) {
                                    retryCountRef.current += 1;
                                    setTimeout(() => {
                                        const img = document.querySelector(`img[src="${src}"]`) as HTMLImageElement;
                                        if (img) {
                                            const separator = src.includes('?') ? '&' : '?';
                                            img.src = `${src}${separator}_retry=${retryCountRef.current}`;
                                        }
                                    }, Math.pow(2, retryCountRef.current) * 1000);
                                } else {
                                    setImageError(true);
                                    setImageLoaded(true);
                                }
                            }}
                            className="w-full h-auto object-cover block"
                            loading={isPriority ? "eager" : "lazy"}
                            decoding="async"
                        />
                    )}
                </motion.div>
            )}

            {/* Error state with retry option */}
            {(imageError || videoError) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-night-sky/5 p-4" style={{ minHeight: '200px' }}>
                    <p className="text-night-sky/40 text-sm mb-2 text-center">
                        Failed to load {isVideo ? "video" : "image"}
                    </p>
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (isVideo) {
                                setVideoError(false);
                                setVideoLoaded(false);
                            } else {
                                setImageError(false);
                                setImageLoaded(false);
                                setUseFallback(false);
                            }
                        }}
                        className="text-xs text-night-sky/60 hover:text-night-sky underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Hover overlay effect */}
            <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none z-10"
            />

            {/* Heart Icon with Save Text - Always visible if saved, show on hover if not saved */}
            {hasArtworkId && artworkId && (
                <motion.button
                    onClick={(e) => onToggleLike(e, artworkId)}
                    disabled={isLoading}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`absolute top-3 right-3 z-30 px-3 py-2 backdrop-blur-md transition-opacity duration-200 hover:bg-black/70 flex items-center gap-2 pointer-events-auto ${isLoading ? "cursor-not-allowed" : "cursor-pointer"
                        } ${isLiked
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        }`}
                    style={{
                        backgroundColor: "rgba(0, 16, 50, 0.74)",
                        pointerEvents: "auto"
                    }}
                    aria-label={isLiked ? "Saved" : "Save"}
                >
                    {isLoading ? (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        />
                    ) : (
                        <>
                            <motion.div
                                animate={isLiked ? { scale: [1, 1.2, 1] } : {}}
                                transition={{ duration: 0.3 }}
                            >
                                <Heart
                                    className={`w-5 h-5 transition-all ${isLiked
                                        ? "fill-red-500 stroke-red-500"
                                        : "fill-none stroke-white stroke-[2]"
                                        }`}
                                />
                            </motion.div>
                            <span className="text-white text-sm font-medium">
                                {isLiked ? "Saved" : "Save"}
                            </span>
                        </>
                    )}
                </motion.button>
            )}
        </div>
    );

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.95 }}
            transition={{
                duration: 0.5,
                delay: (idx % 10) * 0.05, // Stagger animation based on index
                ease: [0.25, 0.46, 0.45, 0.94], // Smooth easing
            }}
            className="w-full"
        >
            {hasArtworkLink ? (
                <Link
                    href={linkDestination}
                    className="block relative group"
                    onMouseEnter={isVideo ? handleVideoMouseEnter : undefined}
                    onMouseLeave={isVideo ? handleVideoMouseLeave : undefined}
                >
                    {mediaContent}
                </Link>
            ) : (
                <a
                    href={linkDestination}
                    target="_blank"
                    rel="noreferrer"
                    className="block relative group"
                    onMouseEnter={isVideo ? handleVideoMouseEnter : undefined}
                    onMouseLeave={isVideo ? handleVideoMouseLeave : undefined}
                >
                    {mediaContent}
                </a>
            )}
        </motion.div>
    );
}