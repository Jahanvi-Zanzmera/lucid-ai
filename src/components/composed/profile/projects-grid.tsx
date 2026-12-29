/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { artistApi } from "@/api/artist";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useRef } from "react";
import { toast } from "sonner";
import { ArtworkLightboxModal } from "./artwork-lightbox-modal";
import {
    buildProjectList,
    filterAssetsToGridItems,
} from "./projects-grid.helpers";
import { useArtworks, useProjectsData } from "./projects-grid.hooks";
import {
    GridItem,
    MediaType,
    ProjectsGridProps,
} from "./projects-grid.types";
import {
    ProjectsHeader,
    CategoryTags,
    MediaTypeFilters,
    ProjectCard,
    AssetCard,
    EmptyProjectState,
    EmptyAssetsState,
    SkeletonGrid,
} from "./projects-grid.ui";

export default function ProjectsGrid({ artistId }: ProjectsGridProps) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"projects" | "assets">("projects");
    const [selectedProject, setSelectedProject] = useState<string | null>(null);
    const [mediaTypeFilter, setMediaTypeFilter] = useState<MediaType>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [artworkToDelete, setArtworkToDelete] = useState<{ id: string; title: string } | null>(null);
    const [lightboxArtwork, setLightboxArtwork] = useState<any | null>(null);
    const queryClient = useQueryClient();

    const {
        allAssets,
        uniqueArtworks,
        loading: artworksLoading,
        error: artworksError,
        hasMore: hasMoreArtworks,
        isLoadingMore: isLoadingMoreArtworks,
        loadMore: loadMoreArtworks,
    } = useArtworks(artistId);


    // Protection: Disable right-click context menu
    // useEffect(() => {
    //     const handleContextMenu = (e: MouseEvent) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     const handleDragStart = (e: DragEvent) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     const handleSelectStart = (e: Event) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     // Disable keyboard shortcuts for dev tools and save
    //     const handleKeyDown = (e: KeyboardEvent) => {
    //         // Disable F12 (DevTools)
    //         if (e.key === 'F12') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+I (DevTools)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'I') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+J (Console)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'J') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+C (Inspect Element)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'C') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+U (View Source)
    //         if (e.ctrlKey && e.key === 'U') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+S (Save Page)
    //         if (e.ctrlKey && e.key === 's') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+P (Print - can be used to save)
    //         if (e.ctrlKey && e.key === 'p') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+A (Select All)
    //         if (e.ctrlKey && e.key === 'a') {
    //             e.preventDefault();
    //             return false;
    //         }
    //     };

    //     // Add event listeners
    //     document.addEventListener('contextmenu', handleContextMenu);
    //     document.addEventListener('dragstart', handleDragStart);
    //     document.addEventListener('selectstart', handleSelectStart);
    //     document.addEventListener('keydown', handleKeyDown);

    //     // Add CSS to prevent selection and dragging
    //     const style = document.createElement('style');
    //     style.id = 'dashboard-protection-styles';
    //     style.textContent = `
    //         * {
    //             -webkit-user-select: none !important;
    //             -moz-user-select: none !important;
    //             -ms-user-select: none !important;
    //             user-select: none !important;
    //             -webkit-touch-callout: none !important;
    //             -webkit-user-drag: none !important;
    //             -khtml-user-drag: none !important;
    //             -moz-user-drag: none !important;
    //             -o-user-drag: none !important;
    //             user-drag: none !important;
    //         }
    //         input, textarea, [contenteditable="true"], [role="textbox"] {
    //             -webkit-user-select: text !important;
    //             -moz-user-select: text !important;
    //             -ms-user-select: text !important;
    //             user-select: text !important;
    //         }
    //         img {
    //             -webkit-user-select: none !important;
    //             -moz-user-select: none !important;
    //             -ms-user-select: none !important;
    //             user-select: none !important;
    //             -webkit-user-drag: none !important;
    //             -khtml-user-drag: none !important;
    //             -moz-user-drag: none !important;
    //             -o-user-drag: none !important;
    //             user-drag: none !important;
    //         }
    //     `;
    //     document.head.appendChild(style);

    //     // Cleanup
    //     return () => {
    //         document.removeEventListener('contextmenu', handleContextMenu);
    //         document.removeEventListener('dragstart', handleDragStart);
    //         document.removeEventListener('selectstart', handleSelectStart);
    //         document.removeEventListener('keydown', handleKeyDown);
    //         const styleElement = document.getElementById('dashboard-protection-styles');
    //         if (styleElement) {
    //             document.head.removeChild(styleElement);
    //         }
    //     };
    // }, []);

    const {
        projects: projectsData,
        projectIds,
        loading: projectsLoading,
        hasMore: hasMoreProjects,
        isLoadingMore: isLoadingMoreProjects,
        loadMore: loadMoreProjects,
    } = useProjectsData(artistId);

    const isOtherArtist = !!artistId;

    const projectList = useMemo(
        () => buildProjectList(uniqueArtworks, projectsData, projectIds, !isOtherArtist),
        [uniqueArtworks, projectsData, projectIds, isOtherArtist]
    );

    const hasProjects = useMemo(
        () => projectList.some((item) => item.id !== "all"),
        [projectList]
    );
    const hasArtworks = uniqueArtworks.length > 0;
    const forceAssetsView = !hasProjects && hasArtworks;

    const isProjectsView = forceAssetsView ? false : viewMode === "projects" || !selectedProject;

    const assetsViewData: GridItem[] = useMemo(
        () =>
            isProjectsView
                ? []
                : filterAssetsToGridItems({
                    allAssets,
                    selectedProject,
                    selectedCategory,
                    mediaTypeFilter,
                    projectIds,
                    isOwnProfile: !isOtherArtist,
                }),
        [allAssets, isProjectsView, selectedProject, selectedCategory, mediaTypeFilter, projectIds, isOtherArtist]
    );

    const projectsViewData: GridItem[] = useMemo(
        () => (hasProjects ? projectList.filter((item) => item.isProject) : []),
        [projectList, hasProjects]
    );

    const items: GridItem[] = isProjectsView ? projectsViewData : assetsViewData;

    useEffect(() => {
        if (forceAssetsView) {
            if (selectedProject !== "all") setSelectedProject("all");
            if (viewMode !== "assets") setViewMode("assets");
            return;
        }

        if (isProjectsView) {
            setSelectedProject(null);
            setMediaTypeFilter(null);
            setSelectedCategory(null);
            if (viewMode !== "projects") setViewMode("projects");
        } else if (viewMode !== "assets") {
            setViewMode("assets");
        }
    }, [forceAssetsView, isProjectsView, viewMode, selectedProject]);

    useEffect(() => {
        if (forceAssetsView) return;
        if (!selectedProject && viewMode !== "projects") {
            setViewMode("projects");
        }
    }, [selectedProject, viewMode, forceAssetsView]);

    const deleteArtworkMutation = useMutation({
        mutationFn: (artworkId: string) => artistApi.deleteArtwork(artworkId),
        onSuccess: () => {
            // Refetch artworks after deletion
            window.location.reload(); // Simple reload to refresh the grid
            setDeleteDialogOpen(false);
            setArtworkToDelete(null);
            toast.success("Artwork deleted successfully", {
                description: "The artwork has been permanently removed.",
            });
        },
        onError: (error: any) => {
            console.error("Failed to delete artwork:", error);
            toast.error("Failed to delete artwork", {
                description:
                    error?.message ||
                    "An error occurred while deleting the artwork. Please try again.",
            });
        },
    });


    const handleUpdate = (itemId: string) => {
        // itemId is now always artwork.id (no asset suffix)
        window.location.href = `/artist/upload?id=${itemId}`;
    };

    const handleDeleteClick = (itemId: string, artworkTitle: string) => {
        setArtworkToDelete({ id: itemId, title: artworkTitle });
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!artworkToDelete) return;
        // itemId is now always artwork.id (no asset suffix) - delete whole artwork
        deleteArtworkMutation.mutate(artworkToDelete.id);
    };

    const handleImageClick = (cover: string, title: string, artworkId?: string) => {
        // If artworkId is provided, open lightbox modal (supports both single and multiple assets)
        if (artworkId) {
            const artwork = uniqueArtworks.find((aw: any) => aw.id === artworkId);
            if (artwork) {
                setLightboxArtwork(artwork);
                return;
            }
        }
    };

    const handleProjectClick = (projectId: string) => {
        setSelectedProject(projectId);
        setViewMode("assets");
    };

    const handleBackToProjects = () => {
        setViewMode("projects");
        setSelectedProject(null);
        setMediaTypeFilter(null);
        setSelectedCategory(null);
    };

    const shouldShowPaperBg =
        !isProjectsView || (!projectsData?.length && !projectsLoading);

    const showProjectsEmpty =
        !forceAssetsView && isProjectsView && !artworksLoading && !artworksError && items.length === 0;

    const showAssetsEmpty = !isProjectsView && items.length === 0;

    const isDeleting = deleteArtworkMutation.isPending;

    // Infinite scroll observer for artworks
    const loadMoreArtworksRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!isProjectsView || !hasMoreArtworks || isLoadingMoreArtworks || artworksLoading) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const target = entries[0];
                if (target.isIntersecting && hasMoreArtworks && !isLoadingMoreArtworks && !artworksLoading) {
                    loadMoreArtworks();
                }
            },
            { threshold: 0.1 }
        );

        const currentRef = loadMoreArtworksRef.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [isProjectsView, hasMoreArtworks, isLoadingMoreArtworks, artworksLoading, loadMoreArtworks]);

    // Infinite scroll observer for projects (when viewing assets)
    const loadMoreProjectsRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (isProjectsView || !hasMoreProjects || isLoadingMoreProjects || projectsLoading) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const target = entries[0];
                if (target.isIntersecting && hasMoreProjects && !isLoadingMoreProjects && !projectsLoading) {
                    loadMoreProjects();
                }
            },
            { threshold: 0.1 }
        );

        const currentRef = loadMoreProjectsRef.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [isProjectsView, hasMoreProjects, isLoadingMoreProjects, projectsLoading, loadMoreProjects]);

    return (
        <>
            <section
                className={`block w-full bg-night-sky relative ${isOtherArtist ? "min-h-[200px] sm:min-h-[240px] lg:min-h-[280px]" : ""
                    }`}
            >
                <Image
                    src="/icon/project_grid_design.png"
                    alt=""
                    width={400}
                    height={230}
                    priority
                    className="absolute top-0 right-0 pointer-events-none object-cover opacity-80"
                />
                <div
                    className={`w-full px-4 min-[425px]:px-5 sm:px-6 lg:px-10 relative ${isOtherArtist ? "py-16 sm:py-20 lg:py-24" : "py-8 sm:py-10 lg:py-12"
                        }`}
                >

                    {!isOtherArtist && (
                        <div className="flex items-center justify-start mt-5 mb-6 sm:mb-8 flex-wrap gap-3 relative w-full">
                            <div className="flex items-center gap-2 sm:gap-3 flex-wrap w-full sm:w-auto mb-12">
                                <Button variant="aqua-marine" size="sm" asChild className="relative">
                                    <Link href="/artist/upload">Upload Work</Link>
                                </Button>
                                <Button
                                    variant="aqua-marine"
                                    size="sm"
                                    className="flex-shrink-0 relative"
                                    asChild
                                >
                                    <Link href="/artist/media-library">Media Library</Link>
                                </Button>
                            </div>
                        </div>
                    )}

                    {isOtherArtist && <div className="mb-[4.5rem] sm:mb-20" />}


                    {(hasProjects || hasArtworks) && <CategoryTags />}
                </div>
            </section>

            <section
                className={`block w-full min-h-[100vh] relative ${shouldShowPaperBg ? "bg-paper" : "bg-night-sky"}`}
            >
                <div className="w-full px-4 min-[425px]:px-5 sm:px-6 lg:px-10 pt-8 sm:pt-10 lg:pt-12 pb-24 sm:pb-32 lg:pb-40 relative">
                    {!isProjectsView && (
                        <>
                            <div className="flex  justify-between mb-6">
                                {hasProjects ? (
                                    <Button
                                        variant="none"
                                        onClick={handleBackToProjects}
                                        size="md"
                                        className="border-none text-tangerine underline px-0"
                                    >
                                        All Projects
                                    </Button>
                                ) : (
                                    <div /> // spacer to keep filters aligned
                                )}
                                <MediaTypeFilters mediaTypeFilter={mediaTypeFilter} onChange={setMediaTypeFilter} />
                            </div>

                            {/* Project Title and Artist Name - Only show when viewing assets with items */}
                            {selectedProject && selectedProject !== "all" && items.length > 0 && (
                                <div className="mb-6">
                                    {(() => {
                                        // Find the project data
                                        const projectData: any = projectsData.find((p: any) => p.id === selectedProject);

                                        // Get artist name from project or from artworks
                                        const projectArtworks = uniqueArtworks.filter(
                                            (artwork: any) => artwork.projectId === selectedProject
                                        );

                                        // Try multiple paths to find the artist username
                                        const artistName =
                                            projectData?.artist?.username ||
                                            projectData?.artist?.fullName ||
                                            projectData?.artistId?.username ||
                                            projectData?.artistId?.fullName ||
                                            projectArtworks[0]?.artist?.username ||
                                            projectArtworks[0]?.artist?.fullName ||
                                            projectArtworks[0]?.artistId?.username ||
                                            projectArtworks[0]?.artistId?.fullName;

                                        return (
                                            <>
                                                {projectData?.title && (
                                                    <h2 className="text-base font-semibold line-clamp-1">
                                                        {projectData.title}
                                                    </h2>
                                                )}
                                                {artistName && (
                                                    <p className="text-xs sm:text-sm line-clamp-1 text-gray-600">
                                                        {artistName}&apos;s Art
                                                    </p>
                                                )}
                                            </>
                                        );
                                    })()}
                                </div>
                            )}
                        </>
                    )}


                    {isProjectsView ? (
                        <div className="grid grid-cols-1 min-[425px]:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 min-[2000px]:grid-cols-5 gap-4 w-full pb-20 sm:pb-24 lg:pb-32">
                            {artworksLoading && items.length === 0 ? (
                                <SkeletonGrid />
                            ) : artworksError ? (
                                <div className="col-span-full h-full flex items-center justify-center text-center py-8">
                                    <p className="text-tangerine">Failed to load artworks. Please try again.</p>
                                </div>
                            ) : showProjectsEmpty ? (
                                <EmptyProjectState isOtherArtist={isOtherArtist} />
                            ) : (
                                <>
                                    {items.map((item: GridItem) => (
                                        <ProjectCard key={item.id} item={item} onClick={handleProjectClick} />
                                    ))}
                                    {/* Infinite scroll trigger for artworks */}
                                    {hasMoreArtworks && (
                                        <div ref={loadMoreArtworksRef} className="col-span-full h-20 flex items-center justify-center">
                                            {isLoadingMoreArtworks && (
                                                <div className="text-tangerine">Loading more artworks...</div>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ) : (
                        /* Masonry Gallery for Assets */
                        <div className="w-full pb-20 sm:pb-24 lg:pb-32">
                            {showAssetsEmpty ? (
                                <EmptyAssetsState selectedProject={selectedProject} isOtherArtist={isOtherArtist} />
                            ) : (
                                <>
                                    {items.length <= 4 ? (
                                        // Row layout for less than 4 items
                                        <div className="flex gap-4 justify-start">
                                            {items.map((item: GridItem) => (
                                                <div
                                                    key={item.id}
                                                    className="flex-1 min-w-0"
                                                    style={{ maxWidth: '420px' }}
                                                >
                                                    <AssetCard
                                                        item={item}
                                                        isOtherArtist={isOtherArtist}
                                                        onPreview={handleImageClick}
                                                        isModalOpen={lightboxArtwork?.id === item.id}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        // Masonry layout for 4 or more items
                                        <>
                                            <style jsx>{`
                                                .masonry-grid {
                                                    column-count: 1;
                                                    column-gap: 16px;
                                                }

                                                @media (min-width: 425px) {
                                                    .masonry-grid {
                                                        column-count: 2;
                                                    }
                                                }
                                                
                                                @media (min-width: 640px) {
                                                    .masonry-grid {
                                                        column-count: 2;
                                                    }
                                                }
                                                
                                                @media (min-width: 1024px) {
                                                    .masonry-grid {
                                                        column-count: 3;
                                                    }
                                                }
                                                
                                                @media (min-width: 1280px) {
                                                    .masonry-grid {
                                                        column-count: 4;
                                                    }
                                                }
                                                
                                                .masonry-item {
                                                    break-inside: avoid;
                                                    margin-bottom: 16px;
                                                    display: inline-block;
                                                    width: 100%;
                                                }
                                            `}</style>
                                            <div className="masonry-grid">
                                                {items.map((item: GridItem) => (
                                                    <div
                                                        key={item.id}
                                                        className="masonry-item"
                                                    >
                                                        <AssetCard
                                                            item={item}
                                                            isOtherArtist={isOtherArtist}
                                                            onPreview={handleImageClick}
                                                            isModalOpen={lightboxArtwork?.id === item.id}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                    {/* Infinite scroll trigger for projects (when viewing assets) */}
                                    {hasMoreProjects && (
                                        <div ref={loadMoreProjectsRef} className="h-20 flex items-center justify-center mt-4">
                                            {isLoadingMoreProjects && (
                                                <div className="text-tangerine">Loading more projects...</div>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {!isOtherArtist && (
                        <ConfirmDialog
                            open={deleteDialogOpen}
                            onOpenChange={setDeleteDialogOpen}
                            title={artworkToDelete?.id?.includes("-asset-") ? "Delete Asset" : "Delete Artwork"}
                            description={`Are you sure you want to delete "${artworkToDelete?.title}"? This action cannot be undone.`}
                            confirmLabel="Delete"
                            cancelLabel="Cancel"
                            onConfirm={handleConfirmDelete}
                            loading={isDeleting}
                            variant="danger"
                        />
                    )}

                    {/* Artwork Lightbox Modal */}
                    {lightboxArtwork && (
                        <ArtworkLightboxModal
                            artwork={lightboxArtwork}
                            onClose={() => setLightboxArtwork(null)}
                            showWatermark={isOtherArtist}
                            onUpdate={!isOtherArtist ? handleUpdate : undefined}
                            onDelete={!isOtherArtist ? handleDeleteClick : undefined}
                            isOtherArtist={isOtherArtist}
                        />
                    )}
                </div >
            </section >
        </>
    );
}


