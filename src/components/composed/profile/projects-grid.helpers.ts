/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Artwork } from "@/api/artist/type";
import {
    GridFilterParams,
    GridItem,
    MediaType,
} from "./projects-grid.types";
import { getPrimaryAsset as getPrimaryAssetUtil, getDisplayAssetUrl } from "@/utils/artwork-helpers";

// Use shared helper function
export const getPrimaryAsset = (artwork: any) => {
    // Handle legacy flattened structure (backward compatibility)
    if (artwork.asset) return artwork.asset;
    // Use shared utility for grouped artworks
    return getPrimaryAssetUtil(artwork);
};

export const getCoverUrl = (artwork: any, _isOwnProfile: boolean = false) => {
    if (!artwork) return "";

    // Ensure assets array exists
    if (!artwork.assets || artwork.assets.length === 0) {
        // Fallback to artwork-level URLs if no assets
        return (
            artwork.previewUrl ||
            artwork.thumbnailUrl ||
            artwork.coverUrl ||
            artwork.imageUrl ||
            ""
        );
    }

    const primaryAsset = getPrimaryAsset(artwork);
    const assetThumb =
        primaryAsset?.thumbnailUrl ||
        primaryAsset?.posterUrl ||
        primaryAsset?.previewUrl ||
        primaryAsset?.metadata?.thumbnailUrl ||
        primaryAsset?.metadata?.posterUrl;

    if (assetThumb) return assetThumb;

    // Use shared helper for display URL
    const displayUrl = getDisplayAssetUrl(artwork);
    if (displayUrl) return displayUrl;

    return (
        artwork.previewUrl ||
        artwork.thumbnailUrl ||
        artwork.coverUrl ||
        artwork.imageUrl ||
        ""
    );
};

// Use artwork.id directly (no flattening - one card per artwork)
export const buildAssetId = (artwork: any) => artwork.id;

// Helper to extract artist name from various data structures
const getArtistName = (item: any): string | undefined => {
    if (!item) return undefined;
    return (item as any).artist?.username ||
        (item as any).artistId?.username ||
        (item as any).artist?.name ||
        (item as any).artistId?.name ||
        (item as any).artistName ||
        undefined;
};

export const getArtworkMediaType = (artwork: Artwork | any): MediaType => {
    const primaryAsset = getPrimaryAsset(artwork);
    if (!primaryAsset) return null;
    if (primaryAsset.mimeType === "image/gif") return "gif";
    return primaryAsset.type || null;
};

// Helper to check if artwork has any asset matching a specific media type
export const hasArtworkMediaType = (artwork: Artwork | any, targetType: MediaType): boolean => {
    if (!artwork?.assets || artwork.assets.length === 0) return false;
    if (!targetType) return true; // If no filter, show all

    return artwork.assets.some((asset: any) => {
        // Check for GIF
        if (targetType === "gif") {
            return asset.mimeType === "image/gif";
        }
        // Check for video
        if (targetType === "video") {
            return asset.type === "video";
        }
        // Check for image (but not GIF, as GIFs are handled separately)
        if (targetType === "image") {
            return asset.type === "image" && asset.mimeType !== "image/gif";
        }
        return false;
    });
};

export const convertArtworkToGridItem = (artwork: Artwork | any, _isOwnProfile: boolean = false): GridItem => {
    if (!artwork) {
        // Return a minimal valid GridItem if artwork is null/undefined
        return {
            id: "",
            title: "Untitled",
            subtitle: "",
            cover: "",
            mediaType: null,
            source: "",
            assetCount: 0,
        };
    }

    // Use shared helper for display URL
    const sourceUrl = getDisplayAssetUrl(artwork);
    // Calculate asset count - prefer totalAssets from API, otherwise use assets array length
    let assetCount = 0;
    if (artwork.totalAssets !== undefined && artwork.totalAssets !== null) {
        assetCount = artwork.totalAssets;
    } else if (Array.isArray(artwork.assets)) {
        assetCount = artwork.assets.length;
    }

    // Extract artist name from artwork (could be in artist object or artistId)
    const artistName = getArtistName(artwork);

    return {
        id: buildAssetId(artwork), // Now returns artwork.id directly (no flattening)
        title: artwork.title || "Untitled",
        subtitle: artwork.description || "",
        cover: getCoverUrl(artwork),
        mediaType: getArtworkMediaType(artwork),
        source: sourceUrl || getCoverUrl(artwork),
        assetCount: assetCount, // Add asset count for badge display
        artistName: artistName, // Add artist name for display
        status: artwork.status, // Add status for badge display
    };
};

export const dedupeArtworks = (assets: any[]) => {
    const map = new Map<string, any>();
    for (const asset of assets) {
        const existing = map.get(asset.id);
        if (!existing || asset.isPrimaryAsset === true) {
            map.set(asset.id, asset);
        }
    }
    return Array.from(map.values());
};

export const deriveProjectIds = (projectsData: any): Set<string> => {
    // Handle both old structure (data.items) and new structure (direct array)
    const items = projectsData?.data?.items || projectsData || [];
    const ids = (Array.isArray(items) ? items.map((p: any) => p.id) : []) as string[];
    return new Set<string>(ids);
};

export const buildProjectList = (
    uniqueArtworks: any[],
    projectsData: any,
    projectIds: Set<string>,
    isOwnProfile: boolean
): GridItem[] => {
    // Handle both old structure (data.items) and new structure (direct array)
    const userProjects = Array.isArray(projectsData)
        ? projectsData
        : (projectsData?.data?.items || []);
    const artworksWithoutProject = uniqueArtworks.filter((artwork: any) => {
        const projectId = artwork.projectId;
        return !projectId || !projectIds.has(projectId);
    });

    const hasUnassignedArtworks = artworksWithoutProject.length > 0;

    const allWorkArtwork = hasUnassignedArtworks ? artworksWithoutProject[0] : null;
    const allWorkPrimaryAsset = allWorkArtwork ? getPrimaryAsset(allWorkArtwork) : null;
    const allWorkCover = allWorkPrimaryAsset?.url || "";
    const allWorkMediaType = allWorkArtwork ? getArtworkMediaType(allWorkArtwork) : null;

    // Get artist name from the first unassigned artwork
    const allWorkArtistName = allWorkArtwork ? getArtistName(allWorkArtwork) : undefined;

    const allWork: GridItem | null = hasUnassignedArtworks
        ? {
            id: "all",
            title: "All Work",
            cover: allWorkCover,
            mediaType: allWorkMediaType,
            source: allWorkPrimaryAsset?.url || allWorkCover,
            isProject: true,
            artistName: allWorkArtistName, // Add artist name from artwork
        }
        : null;

    const projectCovers: GridItem[] = userProjects
        .map((project: any) => {
            const projectArtworks = uniqueArtworks.filter(
                (artwork: any) => artwork.projectId === project.id
            );
            let cover = project.coverImage?.url || "";

            let mediaType: MediaType = null;
            let source = cover;
            let artistName: string | undefined = undefined;

            if (projectArtworks.length > 0) {
                // Get artist name from the first artwork (all artworks in a project belong to the same artist)
                const firstArtwork = projectArtworks[0];
                artistName = getArtistName(firstArtwork);

                if (!cover) {
                    const sortedArtworks = projectArtworks.sort((a: any, b: any) => {
                        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                        return dateB - dateA;
                    });
                    const latestArtwork = sortedArtworks[0];
                    const primaryAsset = getPrimaryAsset(latestArtwork);
                    cover = primaryAsset?.url || "";
                    mediaType = getArtworkMediaType(latestArtwork);
                    source = primaryAsset?.url || cover;
                }
            } else {
                // If project has no artworks, try to get artist name from project object or any artwork in uniqueArtworks
                // First try project object itself
                artistName = getArtistName(project);

                // If still not found, try to get from any artwork in uniqueArtworks (all belong to same artist when viewing another artist's profile)
                if (!artistName && uniqueArtworks.length > 0) {
                    artistName = getArtistName(uniqueArtworks[0]);
                }
            }

            return {
                id: project.id,
                title: project.title,
                cover,
                mediaType,
                source,
                isProject: true,
                artworkCount: projectArtworks.length,
                artistName: artistName, // Add artist name from artworks
                status: project.status, // Add status for badge display
            };
        })
        .filter((project: GridItem) => isOwnProfile || (project.artworkCount ?? 0) > 0);

    return allWork ? [allWork, ...projectCovers] : projectCovers;
};

export const filterAssetsToGridItems = ({
    allAssets,
    selectedProject,
    selectedCategory,
    mediaTypeFilter,
    projectIds,
    isOwnProfile = false,
}: GridFilterParams) => {
    if (!selectedProject || allAssets.length === 0) return [];

    const isUnassigned = (asset: any) => {
        const artworkProjectId = asset.projectId;
        return (
            !artworkProjectId ||
            artworkProjectId === "" ||
            artworkProjectId === null ||
            artworkProjectId === undefined ||
            !projectIds.has(artworkProjectId)
        );
    };

    let filtered =
        selectedProject === "all"
            ? allAssets.filter(isUnassigned)
            : allAssets.filter((asset: any) => asset.projectId === selectedProject);

    if (selectedCategory !== null) {
        filtered = filtered.filter((asset: any) => asset.category === selectedCategory);
    }

    if (mediaTypeFilter) {
        filtered = filtered.filter((asset: any) => {
            // Check if artwork has ANY asset matching the filter type
            return hasArtworkMediaType(asset, mediaTypeFilter);
        });
    }

    // Filter by status based on profile ownership
    // Own profile: show only draft assets
    // Other artist profile: show only published assets
    filtered = filtered.filter((asset: any) => {
        if (isOwnProfile) {
            return asset.status === "draft";
        } else {
            return asset.status === "published";
        }
    });

    return filtered.map((artwork) => convertArtworkToGridItem(artwork, isOwnProfile));
};

