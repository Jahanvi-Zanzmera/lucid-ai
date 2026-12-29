/* eslint-disable @typescript-eslint/no-unused-vars */
import { CATEGORY_TABS, GridItem, MediaType } from "./projects-grid.types";
import { Button } from "@/components/ui";
import Image from "next/image";
import { CameraOff, Eye } from "lucide-react";
import React from "react";
import Link from "next/link";
import { AssetCountBadge } from "@/components/ui/asset-count-badge";

export const ProjectsHeader = ({
    isOtherArtist,
    projectCount,
}: {
    isOtherArtist: boolean;
    projectCount: number;
}) => {
    if (!isOtherArtist) return null;

    return (
        <div className="flex items-center justify-center">
            <div className="text-center space-y-2 text-white">
                <p className="text-xs sm:text-sm uppercase tracking-[0.1em] text-white/70">
                    Artist portfolio
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold">
                    {projectCount > 1 ? "Projects & Work" : "Artwork Collection"}
                </h2>
                <p className="text-white/70 text-sm sm:text-base">
                    {projectCount > 1
                        ? `Explore ${projectCount - 1} project${projectCount > 2 ? "s" : ""} and artwork from this artist.`
                        : "Browse this artist's published artwork collection."}
                </p>
            </div>
        </div>
    );
};

// Helper component for status badge
const StatusBadge = ({ status }: { status?: string }) => {
    if (!status || status === "published") return null;

    const getStatusConfig = (status: string) => {
        switch (status.toLowerCase()) {
            case "draft":
                return {
                    label: "Draft",
                    className: "bg-yellow-500/90 text-white border-yellow-600",
                };
            case "archived":
                return {
                    label: "Archived",
                    className: "bg-gray-500/90 text-white border-gray-600",
                };
            default:
                return {
                    label: status.charAt(0).toUpperCase() + status.slice(1),
                    className: "bg-gray-500/90 text-white border-gray-600",
                };
        }
    };

    const config = getStatusConfig(status);

    return (
        <div className={`absolute top-2 left-2 z-30 px-2 py-1 rounded-md text-xs font-semibold border ${config.className} shadow-lg pointer-events-none`}>
            {config.label}
        </div>
    );
};

export const CategoryTags = () => (
    <div className="w-full">
        <div className="flex items-center justify-between overflow-x-auto scrollbar-hide w-full pb-2 gap-4 sm:gap-6 lg:gap-8">
            {CATEGORY_TABS.map((tab) => (
                <div
                    key={tab.id}
                    className="font-subheader text-aqua-marine text-[19px] uppercase px-3 py-1 whitespace-nowrap flex-shrink-0"
                >
                    {tab.title}
                    <sup>°</sup>
                </div>
            ))}
        </div>
    </div>
);

export const MediaTypeFilters = ({
    mediaTypeFilter,
    onChange,
}: {
    mediaTypeFilter: MediaType;
    onChange: (type: MediaType) => void;
}) => (
    <div className="flex flex-col gap-2">
        {(["all", "image", "video", "gif"] as const).map((type) => {
            const value = type === "all" ? null : type;
            const active = mediaTypeFilter === value;
            return (
                <button
                    key={type}
                    type="button"
                    onClick={() => onChange(active ? null : value)}
                    className={`text-base font-semibold transition-all text-right ${active
                        ? "text-tangerine font-semibold border-b border-dashed border-tangerine"
                        : "text-tangerine hover:text-tangerine hover:border-b hover:border-dashed hover:border-tangerine"
                        }`}
                >
                    {type === "all" ? "All" : `${type[0].toUpperCase()}${type.slice(1)}s`}
                </button>
            );
        })}
    </div>
);

export const ProjectCard = ({
    item,
    onClick,
}: {
    item: GridItem;
    onClick: (projectId: string) => void;
}) => {
    const isVideo = item.mediaType === "video";
    const [imageLoaded, setImageLoaded] = React.useState(false);
    const [videoLoaded, setVideoLoaded] = React.useState(false);
    const [previewShown, setPreviewShown] = React.useState(false);
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const cardRef = React.useRef<HTMLDivElement>(null);
    const [isInView, setIsInView] = React.useState(false);

    // Intersection Observer for lazy loading
    React.useEffect(() => {
        if (!cardRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true);
                        observer.disconnect();
                    }
                });
            },
            { rootMargin: "200px" } // preload a bit earlier to avoid white gaps
        );

        observer.observe(cardRef.current);

        return () => {
            observer.disconnect();
        };
    }, []);

    // Auto-play video for 1 second as preview (videos don't have covers/thumbnails)
    React.useEffect(() => {
        if (isVideo && videoRef.current && !previewShown && isInView) {
            const video = videoRef.current;

            // Set muted immediately and ensure it stays muted
            const ensureMuted = () => {
                video.muted = true;
                video.volume = 0; // Also set volume to 0 as backup
                video.setAttribute('muted', '');
            };

            // Set muted right away
            ensureMuted();

            // Listen for volume changes and keep it muted during preview
            const handleVolumeChange = () => {
                if (!previewShown) {
                    ensureMuted();
                }
            };

            video.addEventListener('volumechange', handleVolumeChange);

            const playPreview = async () => {
                try {
                    // Ensure muted before any play attempt
                    ensureMuted();

                    // Wait for video to be ready
                    if (video.readyState >= 2) {
                        ensureMuted(); // Double-check before playing
                        await video.play();
                        // Ensure it's still muted after play starts
                        ensureMuted();
                        setTimeout(() => {
                            video.pause();
                            video.currentTime = 0; // Reset to start
                            video.removeEventListener('volumechange', handleVolumeChange);
                            setPreviewShown(true);
                        }, 1000); // Play for 1 second
                    } else {
                        video.addEventListener('loadeddata', async () => {
                            try {
                                ensureMuted(); // Ensure muted before playing
                                await video.play();
                                // Ensure it's still muted after play starts
                                ensureMuted();
                                setTimeout(() => {
                                    video.pause();
                                    video.currentTime = 0; // Reset to start
                                    video.removeEventListener('volumechange', handleVolumeChange);
                                    setPreviewShown(true);
                                }, 1000);
                            } catch {
                                // Auto-play was prevented, that's okay
                                video.removeEventListener('volumechange', handleVolumeChange);
                            }
                        }, { once: true });
                    }
                } catch {
                    // Auto-play was prevented, that's okay
                    console.log("Auto-play prevented");
                    video.removeEventListener('volumechange', handleVolumeChange);
                }
            };
            playPreview();

            // Cleanup function
            return () => {
                video.removeEventListener('volumechange', handleVolumeChange);
            };
        }
    }, [isVideo, previewShown, isInView]);

    const handleVideoPlay = () => {
        // Unmute and restore volume when user manually plays the video
        if (videoRef.current) {
            videoRef.current.muted = false;
            videoRef.current.volume = 1; // Restore full volume
        }
    };

    const handleVideoPause = () => {
        // Video paused
    };

    return (
        <article
            ref={cardRef}
            className="relative group overflow-hidden bg-gray border border-night-sky/10 cursor-pointer w-full max-w-[420px] h-[275px] mx-auto"
            onClick={() => onClick(item.id)}
        >
            <div
                className="relative w-full h-full overflow-hidden"
                style={{ backgroundColor: "rgba(0, 16, 50, 0.74)" }}
            >
                {/* Loading skeleton - always show until content is loaded */}
                {((!imageLoaded && !isVideo && item.cover) || (isVideo && !videoLoaded)) && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 animate-pulse z-0" />
                )}
                {isVideo && !videoLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                        <div className="w-16 h-16 rounded-full bg-gray-400 dark:bg-gray-600 opacity-50" />
                    </div>
                )}

                {isVideo && isInView ? (
                    <video
                        ref={videoRef}
                        className={`absolute inset-0 w-[420px] h-[275px] object-cover transition-opacity duration-300 z-20 pointer-events-none ${videoLoaded ? "opacity-100" : "opacity-0"
                            }`}
                        src={item.source || item.cover}
                        playsInline
                        preload="metadata"
                        muted
                        onPlay={handleVideoPlay}
                        onPause={handleVideoPause}
                        onEnded={handleVideoPause}
                        onLoadedData={() => setVideoLoaded(true)}
                        onError={() => setVideoLoaded(true)}
                        style={{ opacity: 0.68 }}
                    />
                ) : item.cover && isInView && !isVideo ? (
                    <div className="absolute inset-0 w-[420px] h-[275px]" >
                        <Image
                            src={item.cover}
                            alt={item.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className={`object-cover transition-opacity duration-300 group-hover:scale-105 pointer-events-none z-20 ${imageLoaded ? "opacity-100" : "opacity-0"
                                }`}
                            quality={85}
                            loading="lazy"
                            unoptimized={item.cover.startsWith("http")}
                            onLoad={() => setImageLoaded(true)}
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = "";
                                setImageLoaded(true);
                            }}
                            style={{ opacity: 0.68 }}
                        />
                    </div>
                ) : !item.cover ? (
                    <div className="absolute inset-0 w-[420px] h-[275px] bg-lavender flex items-center justify-center">
                        <p className="text-tangerine text-xs sm:text-sm text-center px-4">No cover image found</p>
                    </div>
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-100 pointer-events-none z-10" />
                {/* Status badge */}
                <StatusBadge status={item.status} />
                <div className="absolute left-2 sm:left-3 bottom-2 sm:bottom-3 right-2 sm:right-3 z-20 text-paper pointer-events-none">
                    <p className="text-base font-semibold line-clamp-1">{item.title}</p>
                    {item.artistName && (
                        <p className="text-xs sm:text-sm font-light  line-clamp-1">
                            {item.artistName}&apos;s Art
                        </p>
                    )}
                </div>
            </div>
        </article>
    );
};

export const AssetCard = ({
    item,
    isOtherArtist,
    onPreview,
    isModalOpen = false,
}: {
    item: GridItem;
    isOtherArtist: boolean;
    onPreview: (cover: string, title: string, artworkId?: string) => void;
    isModalOpen?: boolean;
}) => {
    const isVideo = item.mediaType === "video";
    const [imageLoaded, setImageLoaded] = React.useState(false);
    const [videoLoaded, setVideoLoaded] = React.useState(false);
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const cardRef = React.useRef<HTMLDivElement>(null);
    const [isInView, setIsInView] = React.useState(false);

    const handleCardClick = () => {
        // Open modal for both images and videos
        // Pass artworkId if available (item.id is artwork.id now)
        onPreview(item.cover, item.title, item.id);
    };

    const handleVideoClick = (e: React.MouseEvent<HTMLVideoElement>) => {
        // If clicking on controls, let browser handle it and don't open modal
        const target = e.target as HTMLVideoElement;
        const rect = target.getBoundingClientRect();
        const clickY = e.clientY - rect.top;
        const videoHeight = rect.height;

        // Controls are typically at the bottom ~10% of the video
        // If clicking in the controls area, prevent modal from opening
        if (clickY > videoHeight * 0.9) {
            e.stopPropagation();
            return;
        }

        // Otherwise, allow the click to bubble up to open the modal
        // Don't stop propagation so handleCardClick can fire
    };

    // Intersection Observer for lazy loading
    React.useEffect(() => {
        if (!cardRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true);
                        observer.disconnect();
                    }
                });
            },
            { rootMargin: "200px" } // Preload earlier to avoid blank gaps
        );

        observer.observe(cardRef.current);

        return () => {
            observer.disconnect();
        };
    }, []);

    // Pause video in asset card when modal is open and prevent it from playing
    React.useEffect(() => {
        if (!isVideo || !videoRef.current) return;

        const video = videoRef.current;

        if (isModalOpen) {
            // Pause immediately when modal opens
            video.pause();

            // Prevent video from playing while modal is open
            const handlePlay = (e: Event) => {
                e.preventDefault();
                video.pause();
            };

            // Also pause on play attempt
            const handlePlayAttempt = () => {
                video.pause();
            };

            video.addEventListener('play', handlePlay);
            video.addEventListener('playing', handlePlayAttempt);

            // Periodically check and pause (in case play event is missed)
            const pauseInterval = setInterval(() => {
                if (!video.paused) {
                    video.pause();
                }
            }, 100);

            return () => {
                video.removeEventListener('play', handlePlay);
                video.removeEventListener('playing', handlePlayAttempt);
                clearInterval(pauseInterval);
            };
        }
    }, [isVideo, isModalOpen]);

    return (
        <article
            ref={cardRef}
            className="relative group overflow-hidden bg-gray-50 border border-night-sky/10 cursor-pointer w-full"
            onClick={handleCardClick}
        >
            <div
                className="relative w-full overflow-hidden"
                style={{ backgroundColor: "rgba(0, 16, 50, 0.74)" }}
            >
                {/* Loading skeleton - always show until content is loaded */}
                {((!imageLoaded && !isVideo && item.cover) || (isVideo && !videoLoaded)) && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 animate-pulse z-0" />
                )}
                {isVideo && !videoLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                        <div className="w-16 h-16 rounded-full bg-gray-400 dark:bg-gray-600 opacity-50" />
                    </div>
                )}

                {isVideo && isInView ? (
                    <video
                        ref={videoRef}
                        className={`w-full h-auto object-contain transition-opacity duration-300 z-20 pointer-events-auto ${videoLoaded ? "opacity-100" : "opacity-0"
                            }`}
                        // style={{ backgroundColor: "rgba(0, 16, 50, 0.74)", opacity: 0.68 }}
                        src={item.source || item.cover}
                        controls={!isModalOpen}
                        playsInline
                        preload="metadata"
                        muted
                        onClick={handleVideoClick}

                        onLoadedData={() => {
                            setVideoLoaded(true);
                            // Ensure video stays paused in card (will play in modal)
                            if (videoRef.current) {
                                videoRef.current.pause();
                            }
                        }}
                        onError={() => setVideoLoaded(true)}
                    />
                ) : item.cover && isInView ? (
                    <div className="relative w-full">
                        <Image
                            src={item.cover}
                            alt={item.title}
                            width={420}
                            height={0}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className={`w-full h-auto object-contain transition-opacity duration-300 group-hover:scale-105 pointer-events-none z-20 ${imageLoaded ? "opacity-100" : "opacity-0"
                                }`}
                            quality={85}
                            loading="lazy"
                            unoptimized={item.cover.startsWith("http")}
                            onLoad={() => setImageLoaded(true)}
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = "";
                                setImageLoaded(true);
                            }}
                            // style={{ backgroundColor: "rgba(0, 16, 50, 0.74)", opacity: 0.68 }}
                        />
                    </div>
                ) : !item.cover && !isVideo ? (
                    <div className="w-full h-64 bg-gray-300 dark:bg-gray-700 flex items-center justify-center">
                        <p className="text-gray-500 dark:text-gray-400 text-xs">No image</p>
                    </div>
                ) : null}

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-100 pointer-events-none z-10" />

                {/* Eye Icon on Hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30 pointer-events-none">
                    <div className="bg-paper backdrop-blur-sm rounded-full p-4 shadow-lg">
                        <Eye className="w-8 h-8 text-night-sky" />
                    </div>
                </div>

                {/* Asset count badge - positioned above gradient */}
                {item.assetCount && item.assetCount > 1 && (
                    <AssetCountBadge count={item.assetCount} />
                )}

                {/*                 <div className="absolute left-2 sm:left-3 bottom-2 sm:bottom-3 right-2 sm:right-3 text-white z-20 pointer-events-none">
                    <p className="text-xs sm:text-sm font-medium opacity-90 line-clamp-1">{item.title}</p>
                    {item.artistName ? (
                        <p className="text-[10px] sm:text-xs opacity-70 line-clamp-1 mt-0.5">
                            {item.artistName}'s Art
                        </p>
                    ) : item.subtitle ? (
                        <p className="text-[10px] sm:text-xs opacity-70 line-clamp-2 mt-0.5">
                            {item.subtitle}
                        </p>
                    ) : null}
                </div> */}
            </div>
        </article>
    );
};

export const EmptyProjectState = ({ isOtherArtist }: { isOtherArtist: boolean }) =>
    isOtherArtist ? (
        <div className="col-span-full flex items-center justify-center min-h-[60vh] py-20 sm:py-24 lg:py-32">
            <div className="max-w-xl w-full bg-paper border border-night-sky/10 shadow-lg rounded-2xl px-8 sm:px-10 py-12 sm:py-16 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-night-sky/5 text-tangerine">
                    <CameraOff className="h-10 w-10 sm:h-12 sm:w-12" />
                </div>
                <p className="text-xl sm:text-2xl font-semibold text-night-sky mb-3">
                    No projects to show yet
                </p>
                <p className="text-night-sky/70 text-base sm:text-lg leading-relaxed">
                    This artist hasn&apos;t shared projects publicly yet. Check back soon to see their work.
                </p>
            </div>
        </div>
    ) : (
        <div className="col-span-full flex items-center justify-center py-12 sm:py-16">
            <div className="w-75 text-center space-y-4">
                <h3 className="text-2xl sm:text-3xl text-tangerine font-semibold uppercase">Get started</h3>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2">
                    <Button variant="aqua-marine" size="sm" asChild className="w-full sm:w-auto">
                        <Link href="/artist/upload">Upload Work</Link>
                    </Button>

                </div>
            </div>
        </div>
    );

export const EmptyAssetsState = ({
    selectedProject,
    isOtherArtist
}: {
    selectedProject: string | null;
    isOtherArtist: boolean;
}) => {
    if (!isOtherArtist) {
        // Show upload button for own profile
        return (
            // <div className="col-span-full text-center py-8">
            //     <Button
            //         variant="tangerine"
            //         asChild
            //         className="text-paper"
            //     >
            //         <Link href="/artist/upload">
            //             Upload Work Now
            //         </Link>
            //     </Button>
            // </div>
            <div className="col-span-full text-center py-8">
                <p className="text-tangerine text-base font-medium">
                    {selectedProject === "all" ? "No content found" : "No content found."}
                </p>
            </div>
        );
    }

    // Show message for other artists' profiles
    return (
        <div className="col-span-full text-center py-8">
            <p className="text-tangerine">
                {selectedProject === "all" ? "No content found" : "No content found."}
            </p>
        </div>
    );
};

export const SkeletonGrid = () => (
    <>
        {Array.from({ length: 6 }).map((_, index) => (
            <article
                key={`loading-${index}`}
                className="relative group overflow-hidden bg-gray-100 border border-gray-200 w-full max-w-[420px] h-[275px] mx-auto"
            >
                <div className="w-full h-full bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
            </article>
        ))}
    </>
);


