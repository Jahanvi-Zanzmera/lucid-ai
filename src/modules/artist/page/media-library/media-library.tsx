/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { artistApi } from "@/api/artist";
import type { Project, Artwork } from "@/api/artist/type";
import { toast } from "sonner";
import { useAuth } from "@/store/providers/auth-provider";
import {
    Search,
    Image as ImageIcon,
    Video,
    FileText,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import ProtectedLayout from "@/components/layout/protected-layout";
import Loader from "@/components/ui/loader";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { MediaItem, ViewMode, MediaTypeFilter, StatusFilter, DateRangeFilter, SizeFilter, DimensionFilter, SortOption, ProjectStatusFilter, ProjectSortOption } from "./types";
import { filterMediaItems } from "./utils/filterUtils";
import MediaCard from "./components/MediaCard";
import MediaListItem from "./components/MediaListItem";
import { ArtworkLightboxModal } from "@/components/composed/profile/artwork-lightbox-modal";


import FilterPanel from "./components/FilterPanel";
import ToolPanel from "./components/ToolPanel";
import MediaLibrarySidebar from "./components/MediaLibrarySidebar";
import { getPrimaryAsset } from "@/utils/artwork-helpers";

export default function MediaLibrary() {
    const { currentUser } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [totalArtworksCount, setTotalArtworksCount] = useState<number>(0);
    const [serverTotalPages, setServerTotalPages] = useState<number>(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [limit, setLimit] = useState<number>(10);
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [searchQuery, setSearchQuery] = useState("");
    const [mediaTypeFilter, setMediaTypeFilter] = useState<MediaTypeFilter>('all');
    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
    const [lightboxImage, setLightboxImage] = useState<MediaItem | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [itemPendingDelete, setItemPendingDelete] = useState<MediaItem | null>(null);
    const [showMobileSidebar, setShowMobileSidebar] = useState(false);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    // Filter states
    const [showFilters, setShowFilters] = useState(false);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>('all');
    const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all');
    const [dimensionFilter, setDimensionFilter] = useState<DimensionFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('newest');

    // ... (rest of the code)


    // Sidebar states
    const [projectSearchQuery, setProjectSearchQuery] = useState("");
    const [projectStatusFilter, setProjectStatusFilter] = useState<ProjectStatusFilter>('all');
    const [projectSortOption, setProjectSortOption] = useState<ProjectSortOption>('recent');

    // Extract media items from artworks
    // Backend now returns grouped artworks - show one card per artwork with primary asset
    // But keep asset-level management capabilities
    const mediaItems = useMemo(() => {
        const items: MediaItem[] = [];

        // Filter artworks by selected project
        const filteredArtworks = selectedProjectId
            ? artworks.filter(artwork => {
                const project = projects.find(p => p.id === selectedProjectId);
                return project?.artworkIds?.includes(artwork.id);
            })
            : artworks;

        // Group by artwork - one MediaItem per artwork using primary asset
        filteredArtworks.forEach((artwork: any) => {
            // Get primary asset
            const primaryAsset = getPrimaryAsset(artwork);
            if (!primaryAsset) return;

            // Skip if no valid URL or key
            if (!primaryAsset.url && !primaryAsset.key) return;

            const isVideo = primaryAsset.type === 'video' || primaryAsset.mimeType?.startsWith('video/') || false;
            const primaryAssetIndex = artwork.primaryAssetIndex ?? 0;
            const totalAssets = artwork.assets?.length ?? 0;

            // Create one MediaItem per artwork (using primary asset for display)
            items.push({
                id: artwork.id, // Use artwork.id (no asset suffix for grouped display)
                artworkId: artwork.id,
                artworkTitle: artwork.title,
                assetIndex: primaryAssetIndex, // Store primary asset index for reference
                assetsCount: totalAssets, // Total assets in this artwork
                type: isVideo ? 'video' : 'image',
                url: primaryAsset.url || '',
                watermarkedUrl: primaryAsset.watermarkedUrl,
                thumbnailUrl: primaryAsset.thumbnailUrl,
                mimeType: primaryAsset.mimeType || (isVideo ? 'video/*' : 'image/*'),
                width: primaryAsset.width,
                height: primaryAsset.height,
                sizeBytes: primaryAsset.sizeBytes ?? 0,
                originalFilename: primaryAsset.originalFilename || primaryAsset.key || `asset-${primaryAssetIndex}`,
                createdAt: artwork.createdAt,
                artworkStatus: artwork.status,
                // Store all assets for asset-level management
                allAssets: artwork.assets || []
            });
        });

        return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [artworks, projects, selectedProjectId]);

    const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(null);
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

    // Handle search input change with debounce
    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        if (debounceTimeout) clearTimeout(debounceTimeout);
        
        const timeout = setTimeout(() => {
            setDebouncedSearchQuery(value);
        }, 500);
        setDebounceTimeout(timeout);
    };

    // Filter media items using utility function - use debounced query
    const allFilteredItems = useMemo(() => {
        return filterMediaItems(
            mediaItems,
            debouncedSearchQuery,
            mediaTypeFilter,
            statusFilter,
            dateRangeFilter,
            sizeFilter,
            dimensionFilter,
            sortOption
        );
    }, [mediaItems, debouncedSearchQuery, mediaTypeFilter, statusFilter, dateRangeFilter, sizeFilter, dimensionFilter, sortOption]);

    // Check if any filters are active (excluding project selection)
    const hasActiveFilters = useMemo(() => {
        return debouncedSearchQuery !== "" ||
            mediaTypeFilter !== 'all' ||
            statusFilter !== 'all' ||
            dateRangeFilter !== 'all' ||
            sizeFilter !== 'all' ||
            dimensionFilter !== 'all';
    }, [debouncedSearchQuery, mediaTypeFilter, statusFilter, dateRangeFilter, sizeFilter, dimensionFilter]);

    // When a project is selected OR filters are active, use client-side pagination (fetch all artworks)
    // Otherwise, use server-side pagination (API handles pagination)
    const useClientSidePagination = !!selectedProjectId || hasActiveFilters;

    // Calculate pagination
    const filteredItemsTotal = allFilteredItems.length;
    const filteredTotalPages = useClientSidePagination
        ? Math.max(1, Math.ceil(filteredItemsTotal / limit))
        : serverTotalPages; // Use server-provided totalPages when using server-side pagination

    // Apply pagination: client-side when project selected or filters active, otherwise use all filtered items (server already paginated)
    const filteredItems = useMemo(() => {
        if (useClientSidePagination) {
            // Client-side pagination: slice the filtered items
            const startIndex = (currentPage - 1) * limit;
            const endIndex = startIndex + limit;
            return allFilteredItems.slice(startIndex, endIndex);
        } else {
            // Server-side pagination: use all filtered items (API already returned the correct page)
            return allFilteredItems;
        }
    }, [allFilteredItems, currentPage, limit, useClientSidePagination]);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalArtworks = totalArtworksCount; // Use total from API, not current page count
        const totalProjects = projects.length;
        const publishedProjects = projects.filter(p => p.status === 'published').length;
        const draftProjects = projects.filter(p => p.status === 'draft').length;
        // totalMediaItems shows count from current page's artworks (since we're paginating)
        // This represents the media items visible on the current page
        const totalMediaItems = mediaItems.length;

        return {
            totalArtworks,
            totalProjects,
            publishedProjects,
            draftProjects,
            totalMediaItems
        };
    }, [totalArtworksCount, projects, mediaItems]);

    const fetchProjects = useCallback(async () => {
        if (!currentUser?.id) {
            throw new Error('User not authenticated');
        }
        const projectsResponse = await artistApi.getProjects({ limit: 50, artistId: currentUser.id });
        if (projectsResponse.success && projectsResponse.data) {
            setProjects(projectsResponse.data.items || []);
            return projectsResponse.data.items || [];
        }
        throw new Error(projectsResponse.message || 'Failed to load projects');
    }, [currentUser?.id]);

    const fetchArtworks = useCallback(async (page: number, pageLimit: number, fetchAll: boolean = false) => {
        // When a project is selected, fetch all artworks for client-side filtering and pagination
        const artworksResponse = await artistApi.getArtworks({
            page: fetchAll ? 1 : page,
            limit: fetchAll ? 0 : pageLimit, // 0 means fetch all
            all: fetchAll,
            artistId: currentUser?.id

        });
        if (artworksResponse.success && artworksResponse.data) {
            setArtworks(artworksResponse.data.items || []);
            // Store the total count from API response
            setTotalArtworksCount(artworksResponse.data.total || 0);
            // Store totalPages for server-side pagination
            if (!fetchAll) {
                setServerTotalPages(artworksResponse.data.totalPages || 1);
            }
            // Update current page only when not fetching all (server-side pagination)
            if (!fetchAll && artworksResponse.data.page) {
                setCurrentPage(artworksResponse.data.page);
            }
            return artworksResponse.data.items || [];
        }
        throw new Error(artworksResponse.message || 'Failed to load media library');
    }, [currentUser?.id]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearchQuery, mediaTypeFilter, statusFilter, dateRangeFilter, sizeFilter, dimensionFilter, selectedProjectId, limit]);

    // Determine if we should fetch all artworks (for client-side pagination)
    const shouldFetchAll = useMemo(() => {
        return !!selectedProjectId || hasActiveFilters;
    }, [selectedProjectId, hasActiveFilters]);

    // Fetch projects and artworks
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Keep loading true for background operations, but UI won't block unless isInitialLoad is true
                setLoading(true);
                setError(null);
                
                // When a project is selected OR filters are active, fetch all artworks for client-side filtering
                await Promise.all([
                    fetchProjects(),
                    fetchArtworks(currentPage, limit, shouldFetchAll)
                ]);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError(err instanceof Error ? err.message : 'Failed to load media library');
            } finally {
                setLoading(false);
                setIsInitialLoad(false);
            }
        };

        fetchData();

    }, [selectedProjectId, hasActiveFilters]); // Refetch when project selection or filter state changes

    // Refetch artworks when page/limit changes (only for server-side pagination, i.e., when no filters/project)
    useEffect(() => {
        if (!shouldFetchAll) {
            const fetchData = async () => {
                try {
                    setLoading(true);
                    setError(null);
                    await fetchArtworks(currentPage, limit, false);
                } catch (err) {
                    console.error('Error fetching data:', err);
                    setError(err instanceof Error ? err.message : 'Failed to load media library');
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        }
    }, [fetchArtworks, currentPage, limit, shouldFetchAll]);

    const toggleSelect = (itemId: string) => {
        setSelectedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            } else {
                newSet.add(itemId);
            }
            return newSet;
        });
    };

    const toggleSelectAll = () => {
        if (selectedItems.size === filteredItems.length) {
            setSelectedItems(new Set());
        } else {
            const allIds = new Set(filteredItems.map(item => item.id));
            setSelectedItems(allIds);
        }
    };

    const isAllSelected = filteredItems.length > 0 && selectedItems.size === filteredItems.length;

    const handleDelete = () => {
        if (selectedItems.size === 0) return;
        setShowDeleteDialog(true);
    };

    const confirmDelete = async () => {
        setShowDeleteDialog(false);

        // If a single item is pending delete (per-item action from lightbox or card), handle that first
        if (itemPendingDelete) {
            const item = itemPendingDelete;
            setItemPendingDelete(null);
            try {
                // Always delete the whole artwork
                const res = await artistApi.deleteArtwork(item.artworkId);
                if (!res.success) {
                    throw new Error(res.message || "Failed to delete artwork");
                }
                toast.success("Artwork deleted successfully");

                // Close dialogs and lightbox
                setShowDeleteDialog(false);
                closeLightbox();

                // Refresh both projects and artworks
                const shouldFetchAll = !!selectedProjectId || hasActiveFilters;
                const [refreshedArtworks] = await Promise.all([
                    fetchArtworks(currentPage, limit, shouldFetchAll),
                    fetchProjects()
                ]);

                // If current page is empty after deletion, go to previous page
                if (refreshedArtworks.length === 0 && currentPage > 1) {
                    setCurrentPage(currentPage - 1);
                }
            } catch (error) {
                console.error("Error deleting media item:", error);
                toast.error(error instanceof Error ? error.message : "Failed to delete media item");
            }
            return;
        }

        if (selectedItems.size === 0) return;

        try {
            // Bulk delete: delete selected artworks
            const selectedMediaItems = filteredItems.filter(item => selectedItems.has(item.id));
            if (selectedMediaItems.length === 0) {
                toast.error("No media selected for deletion");
                return;
            }

            // Get unique artwork IDs to delete (since multiple items might reference the same artwork)
            const uniqueArtworkIds = Array.from(new Set(selectedMediaItems.map(item => item.artworkId)));

            let deletedArtworks = 0;

            for (const artworkId of uniqueArtworkIds) {
                const res = await artistApi.deleteArtwork(artworkId);
                if (res.success) {
                    deletedArtworks += 1;
                } else {
                    throw new Error(res.message || "Failed to delete artwork");
                }
            }

            const artworkMsg = deletedArtworks > 0 ? `${deletedArtworks} artwork${deletedArtworks > 1 ? 's' : ''}` : '';
            toast.success(`${artworkMsg} deleted successfully` || "Selected items deleted");

            // Close dialog and clear selection
            setShowDeleteDialog(false);
            setSelectedItems(new Set());

            // Refresh both projects and artworks
            const shouldFetchAll = !!selectedProjectId || hasActiveFilters;
            const [refreshedArtworks] = await Promise.all([
                fetchArtworks(currentPage, limit, shouldFetchAll),
                fetchProjects()
            ]);

            // If current page is empty after deletion, go to previous page
            if (refreshedArtworks.length === 0 && currentPage > 1) {
                setCurrentPage(currentPage - 1);
            }
        } catch (error) {
            console.error('Error deleting artworks:', error);
            toast.error(error instanceof Error ? error.message : "Failed to delete selected items");
        }
    };

    const openLightbox = (item: MediaItem) => {
        // Always use LightboxModal - it now supports multiple assets
        setLightboxImage(item);
    };

    const closeLightbox = () => {
        setLightboxImage(null);
    };

    const clearFilters = () => {
        setStatusFilter('all');
        setDateRangeFilter('all');
        setSizeFilter('all');
        setDimensionFilter('all');
        setSortOption('newest');
    };

    const handleProjectArchived = useCallback(async (projectId: string) => {
        try {
            const shouldFetchAll = selectedProjectId === projectId || hasActiveFilters;
            await Promise.all([fetchProjects(), fetchArtworks(currentPage, limit, shouldFetchAll)]);
        } catch (error) {
            console.error('Error refreshing media after archiving project:', error);
        } finally {
            setSelectedItems(new Set());
            setSelectedProjectId(prev => (prev === projectId ? null : prev));
        }
    }, [fetchProjects, fetchArtworks, currentPage, limit, selectedProjectId, hasActiveFilters]);

    const handleProjectUnarchived = useCallback(async (projectId: string) => {
        void projectId;
        try {
            const shouldFetchAll = !!selectedProjectId || hasActiveFilters;
            await Promise.all([fetchProjects(), fetchArtworks(currentPage, limit, shouldFetchAll)]);
        } catch (error) {
            console.error('Error refreshing media after unarchiving project:', error);
        } finally {
            setSelectedItems(new Set());
            // Keep the project selected if it was selected before unarchiving
        }
    }, [fetchProjects, fetchArtworks, currentPage, limit, selectedProjectId, hasActiveFilters]);

    const handleArtworksDropped = useCallback(async (projectId: string, artworkIds: string[]) => {
        void projectId;
        void artworkIds;
        try {
            const shouldFetchAll = !!selectedProjectId || hasActiveFilters;
            await Promise.all([fetchProjects(), fetchArtworks(currentPage, limit, shouldFetchAll)]);
            // Clear selection after adding to project
            setSelectedItems(new Set());
        } catch (error) {
            console.error('Error refreshing media after adding artworks to project:', error);
        }
    }, [fetchProjects, fetchArtworks, currentPage, limit, selectedProjectId, hasActiveFilters]);

    const handleRemoveFromProject = useCallback(async (artworkIds: string[]) => {
        if (!selectedProjectId || artworkIds.length === 0) return;

        try {
            const response = await artistApi.updateProject(selectedProjectId, {
                removeArtworkIds: artworkIds
            } as Record<string, unknown>);

            if (!response.success) {
                throw new Error(response.message || "Failed to remove artworks from project");
            }

            toast.success(response.message || `${artworkIds.length} artwork(s) removed from project successfully`);

            // Refresh both projects and artworks
            const shouldFetchAll = !!selectedProjectId || hasActiveFilters;
            await Promise.all([fetchProjects(), fetchArtworks(currentPage, limit, shouldFetchAll)]);

            // Clear selection after removal
            setSelectedItems(new Set());
        } catch (error) {
            console.error('Error removing artworks from project:', error);
            toast.error(error instanceof Error ? error.message : "Failed to remove artworks from project");
        }
    }, [selectedProjectId, fetchProjects, fetchArtworks, currentPage, limit, hasActiveFilters]);

    const handleProjectUpdated = useCallback(async (projectId: string) => {
        void projectId;
        try {
            await fetchProjects();
        } catch (error) {
            console.error('Error refreshing projects after update:', error);
        }
    }, [fetchProjects]);

    const handleStatusChange = useCallback(async (artworkId: string, status: 'draft' | 'published' | 'archived') => {
        try {
            const response = await artistApi.updateArtworkStatus(artworkId, status);

            if (response.success) {
                toast.success(response.message || `Artwork status updated to ${status}`);

                // Refresh artworks list with current pagination
                try {
                    const shouldFetchAll = !!selectedProjectId || hasActiveFilters;
                    await fetchArtworks(currentPage, limit, shouldFetchAll);
                } catch (err) {
                    console.error('Error refreshing artworks:', err);
                }
            } else {
                toast.error(response.message || "Failed to update artwork status");
            }
        } catch (error) {
            console.error('Error updating artwork status:', error);
            toast.error(error instanceof Error ? error.message : "Failed to update artwork status");
        }
    }, [fetchArtworks, currentPage, limit, selectedProjectId, hasActiveFilters]);

    const handleAddToOverview = useCallback(async (url: string) => {
        try {
            const formData = new FormData();
            if (currentUser?.id) {
                formData.append('userId', currentUser.id);
            }
            // Set the featured image URL to the selected media URL
            formData.append('featuredImageUrl', url);

            const response = await artistApi.updateProfile(formData);

            if (response.success) {
                toast.success("Featured work updated successfully! This media will now appear in your profile overview.");
            } else {
                toast.error(response.message || "Failed to update featured work");
            }
        } catch (error) {
            console.error('Error updating featured work:', error);
            toast.error(error instanceof Error ? error.message : "Failed to update featured work");
        }
    }, [currentUser?.id]);

    // Extract unique artwork IDs from selected media items
    const selectedArtworkIds = useMemo(() => {
        const artworkIdSet = new Set<string>();
        filteredItems.forEach(item => {
            if (selectedItems.has(item.id)) {
                artworkIdSet.add(item.artworkId);
            }
        });
        return artworkIdSet;
    }, [selectedItems, filteredItems]);

    const isSingleDelete = !!itemPendingDelete;

    // For bulk delete dialog messaging: count unique artworks selected
    const bulkArtworkCount = useMemo(() => {
        const artworkIdSet = new Set<string>();
        filteredItems.forEach(item => {
            if (selectedItems.has(item.id)) {
                artworkIdSet.add(item.artworkId);
            }
        });
        return artworkIdSet.size;
    }, [filteredItems, selectedItems]);

    if (loading && isInitialLoad) {
        return (
            <ProtectedLayout requiredRole="artist">
                <div className="min-h-screen flex items-center justify-center bg-paper ">
                    <Loader />
                </div>
            </ProtectedLayout>
        );
    }
    if (error) {
        return (
            <ProtectedLayout requiredRole="artist">
                <div className="min-h-screen bg-paper p-6">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center py-12">
                            <p className="text-red-600 mb-4">{error}</p>
                            <Button onClick={() => window.location.reload()}>Retry</Button>
                        </div>
                    </div>
                </div>
            </ProtectedLayout>
        );
    }

    const selectedProject = projects.find(p => p.id === selectedProjectId);

    return (
        <ProtectedLayout requiredRole="artist">
            <div className="min-h-screen bg-paper flex relative">
                {/* Mobile Sidebar Overlay */}
                {showMobileSidebar && (
                    <div
                        className="fixed inset-0 bg-black/50 z-[50] md:hidden transition-opacity"
                        onClick={() => setShowMobileSidebar(false)}
                    />
                )}

                {/* Sidebar */}
                <MediaLibrarySidebar
                    className={cn(
                        "fixed inset-y-0 left-0 z-[60] md:z-[40] min-h-screen w-[85vw] md:w-80 shadow-2xl md:shadow-none transform transition-transform duration-300 md:relative md:translate-x-0 border-r border-night-sky/10",
                        showMobileSidebar ? "translate-x-0" : "-translate-x-full"
                    )}
                    projects={projects}
                    selectedProjectId={selectedProjectId}
                    projectSearchQuery={projectSearchQuery}
                    projectStatusFilter={projectStatusFilter}
                    projectSortOption={projectSortOption}
                    stats={stats}
                    onProjectSelect={(id) => {
                        setSelectedProjectId(id);
                        setShowMobileSidebar(false);
                    }}
                    onProjectSearchChange={setProjectSearchQuery}
                    onProjectStatusFilterChange={setProjectStatusFilter}
                    onProjectSortChange={setProjectSortOption}
                    onProjectArchived={handleProjectArchived}
                    onProjectUnarchived={handleProjectUnarchived}
                    onProjectUpdated={handleProjectUpdated}
                    onArtworksDropped={handleArtworksDropped}
                    selectedArtworkIds={selectedArtworkIds}
                    artworks={artworks}
                />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex-1">
                        <div className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8">
                            {/* Header with Mobile Menu Toggle */}
                             <div className="mb-6 md:mb-8 flex items-center gap-3">
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    className="md:hidden flex-shrink-0"
                                    onClick={() => setShowMobileSidebar(true)}
                                >
                                    <Menu className="w-5 h-5" />
                                </Button>
                                <div className="flex-1 min-w-0 flex items-center justify-between">
                                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-night-sky truncate">
                                        {selectedProject ? selectedProject.title : 'Media Library'}
                                    </h1>
                                    {selectedProjectId && (
                                        <Button
                                            variant="none"
                                            size="sm"
                                            onClick={() => setSelectedProjectId(null)}
                                            className="flex items-center gap-2 flex-shrink-0"
                                        >
                                            {/* <ChevronLeft className="w-4 h-4" /> */}
                                            Back
                                        </Button>
                                    )}
                                </div>
                            </div>
                            {/* Tool Panel */}
                            <ToolPanel
                                viewMode={viewMode}
                                showFilters={showFilters}
                                onViewModeChange={setViewMode}
                                onToggleFilters={() => setShowFilters(!showFilters)}
                            />

                            {/* Filter Panel */}
                            <FilterPanel
                                showFilters={showFilters}
                                statusFilter={statusFilter}
                                dateRangeFilter={dateRangeFilter}
                                sizeFilter={sizeFilter}
                                dimensionFilter={dimensionFilter}
                                sortOption={sortOption}
                                onStatusFilterChange={setStatusFilter}
                                onDateRangeFilterChange={setDateRangeFilter}
                                onSizeFilterChange={setSizeFilter}
                                onDimensionFilterChange={setDimensionFilter}
                                onSortOptionChange={setSortOption}
                                onClearFilters={clearFilters}
                            />



                            {/* Toolbar */}
                            <div className="mb-6 space-y-4">
                                {/* Search and Filters Row */}
                                <div className="flex flex-col sm:flex-row gap-4">
                                    {/* Search */}
                                    <div className="relative flex-1">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-night-sky/50 w-5 h-5 z-10" />
                                        <Input
                                            type="text"
                                            placeholder="Search by artwork title"
                                            value={searchQuery}
                                            onChange={(e) => handleSearchChange(e.target.value)}
                                            className="pl-10"
                                            uiSize="sm"
                                            rounded="md"
                                        />
                                    </div>

                                    {/* Media Type Filter */}
                                    <div className="flex gap-2">
                                        <Button
                                            variant={mediaTypeFilter === 'all' ? 'primary' : 'outline'}
                                            size="sm"
                                            onClick={() => setMediaTypeFilter('all')}
                                        >
                                            All
                                        </Button>
                                        <Button
                                            variant={mediaTypeFilter === 'image' ? 'primary' : 'outline'}
                                            size="sm"
                                            onClick={() => setMediaTypeFilter('image')}
                                        >
                                            <ImageIcon className="w-4 h-4 mr-2" />
                                            Images
                                        </Button>
                                        <Button
                                            variant={mediaTypeFilter === 'video' ? 'primary' : 'outline'}
                                            size="sm"
                                            onClick={() => setMediaTypeFilter('video')}
                                        >
                                            <Video className="w-4 h-4 mr-2" />
                                            Videos
                                        </Button>
                                    </div>
                                </div>

                                {/* Bulk Actions */}
                                {selectedItems.size > 0 && (
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 bg-tangerine/10 border border-tangerine/20 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <span className="text-night-sky font-medium text-sm sm:text-base">
                                                {selectedItems.size} item(s) selected
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedProjectId && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        const selectedArtworkIds = Array.from(new Set(
                                                            filteredItems
                                                                .filter(item => selectedItems.has(item.id))
                                                                .map(item => item.artworkId)
                                                        ));
                                                        handleRemoveFromProject(selectedArtworkIds);
                                                    }}
                                                    className="text-xs sm:text-sm flex-1 sm:flex-none min-w-0"
                                                >
                                                    Remove
                                                </Button>
                                            )}
                                            <Button
                                                variant="danger"
                                                size="sm"
                                                onClick={handleDelete}
                                                className="text-xs sm:text-sm flex-1 sm:flex-none"
                                            >
                                                Delete
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setSelectedItems(new Set())}
                                                className="text-xs sm:text-sm flex-1 sm:flex-none"
                                            >
                                                Clear
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Results Count and Select All */}
                            <div className="mb-4 flex items-center justify-between">
                                <div className="text-sm text-night-sky/70">
                                    {/* Showing {filteredItems.length} of {filteredItemsTotal} media items */}
                                    {/* {selectedProjectId && (
                                        <span className="ml-1">(from selected project)</span>
                                    )} */}
                                </div>
                                {filteredItems.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="select-all"
                                            label=""
                                            checked={isAllSelected}
                                            onChange={() => toggleSelectAll()}
                                            className="m-0 [&_label]:hidden"
                                        />
                                        <button
                                            onClick={toggleSelectAll}
                                            className="text-sm font-medium text-night-sky hover:text-tangerine transition-colors"
                                        >
                                            {isAllSelected ? 'Deselect All' : 'Select All'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Media Grid/List */}
                            {filteredItems.length === 0 ? (
                                <div className="text-center py-12">
                                    <FileText className="w-16 h-16 text-night-sky/30 mx-auto mb-4" />
                                    <p className="text-night-sky text-lg mb-2">No media found</p>
                                </div>
                            ) : viewMode === 'grid' ? (
                                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                                    {filteredItems.map((item) => {
                                        const isSelected = selectedItems.has(item.id);
                                        // Find the first selected item in the filtered list
                                        const firstSelectedItem = filteredItems.find(i => selectedItems.has(i.id));

                                        return (
                                            <MediaCard
                                                key={item.id}
                                                item={item}
                                                isSelected={isSelected}
                                                onSelect={() => toggleSelect(item.id)}
                                                onView={() => openLightbox(item)}
                                                onStatusChange={handleStatusChange}
                                                onRemoveFromProject={selectedProjectId ? (artworkId) => handleRemoveFromProject([artworkId]) : undefined}
                                                onAddToOverview={handleAddToOverview}
                                                showRemoveFromProject={!!selectedProjectId}
                                            />
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {filteredItems.map((item) => {
                                        const isSelected = selectedItems.has(item.id);
                                        // Find the first selected item in the filtered list
                                        const firstSelectedItem = filteredItems.find(i => selectedItems.has(i.id));

                                        return (
                                            <MediaListItem
                                                key={item.id}
                                                item={item}
                                                isSelected={isSelected}
                                                onSelect={() => toggleSelect(item.id)}
                                                onView={() => openLightbox(item)}
                                                onStatusChange={handleStatusChange}
                                                onRemoveFromProject={selectedProjectId ? (artworkId) => handleRemoveFromProject([artworkId]) : undefined}
                                                onAddToOverview={handleAddToOverview}
                                                showRemoveFromProject={!!selectedProjectId}
                                            />
                                        );
                                    })}
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Pagination - Fixed at bottom */}
                    {filteredItemsTotal > 0 && (
                        <div className="border-t border-night-sky/10 bg-paper pt-4 pb-8 flex-shrink-0">
                            <div className="max-w-7xl mx-auto px-6 sm:px-8">
                                <div className="flex flex-row items-center justify-between gap-2 sm:gap-4">
                                    {/* Items per page selector */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs sm:text-sm text-night-sky/70">Items per page:</span>
                                        <Select
                                            value={limit.toString()}
                                            onValueChange={(value) => {
                                                setLimit(Number(value));
                                                setCurrentPage(1);
                                            }}
                                        >
                                            <SelectTrigger className="w-20 h-9" iconWidth={14} iconHeight={12}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="10">10</SelectItem>
                                                <SelectItem value="20">20</SelectItem>
                                                <SelectItem value="50">50</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Page info and navigation */}
                                    {filteredTotalPages > 1 && (
                                        <div className="flex items-center gap-4">
                                            <div className="text-sm text-night-sky/70">
                                                Page <span className="font-semibold text-night-sky">{currentPage}</span> of{" "}
                                                <span className="font-semibold text-night-sky">{filteredTotalPages}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                    disabled={currentPage === 1 || loading}
                                                    className="hover:bg-tangerine hover:text-white hover:border-tangerine transition-colors"
                                                >
                                                    <ChevronLeft className="w-4 h-4" />
                                                    Previous
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setCurrentPage((p) => Math.min(filteredTotalPages, p + 1))}
                                                    disabled={currentPage === filteredTotalPages || loading}
                                                    className="hover:bg-tangerine hover:text-white hover:border-tangerine transition-colors"
                                                >
                                                    Next
                                                    <ChevronRight className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                    {filteredTotalPages === 1 && filteredItemsTotal > 0 && (
                                        <div className="text-sm text-night-sky/70">
                                            {filteredItems.length}/{filteredItemsTotal}
                                        </div>
                                    )}

                                </div>
                            </div>
                        </div>
                    )}

                    {/* Lightbox */}
                    {lightboxImage && (
                        <ArtworkLightboxModal
                            artwork={artworks.find(a => a.id === lightboxImage.artworkId) || {
                                id: lightboxImage.artworkId,
                                title: lightboxImage.artworkTitle,
                                assets: lightboxImage.allAssets || [],
                                primaryAssetIndex: lightboxImage.assetIndex,
                                status: lightboxImage.artworkStatus,
                                createdAt: lightboxImage.createdAt
                            }}
                            onClose={closeLightbox}
                            onDelete={(artworkId) => {
                                // Find item to delete
                                const item = filteredItems.find(i => i.artworkId === artworkId) || mediaItems.find(i => i.artworkId === artworkId);
                                if (item) {
                                    setItemPendingDelete(item);
                                    setShowDeleteDialog(true);
                                }
                            }}
                            showWatermark={false}
                        />
                    )}

                    {/* Delete Confirmation Dialog */}
                    <ConfirmDialog
                        open={showDeleteDialog}
                        onOpenChange={(open) => {
                            setShowDeleteDialog(open);
                            if (!open && itemPendingDelete) {
                                setItemPendingDelete(null);
                            }
                        }}
                        title={
                            isSingleDelete
                                ? "Delete this artwork?"
                                : bulkArtworkCount === 1
                                    ? "Delete selected artwork?"
                                    : "Delete selected artworks?"
                        }
                        description={
                            isSingleDelete
                                ? "This will delete this artwork and all of its media assets. This action cannot be undone."
                                : `This will permanently delete ${bulkArtworkCount} artwork(s) and all of their media assets from your library. This action cannot be undone.`
                        }
                        confirmLabel="Delete"
                        cancelLabel="Cancel"
                        onConfirm={confirmDelete}
                        variant="danger"
                    />
                </div>
            </div>
        </ProtectedLayout>
    );
}
