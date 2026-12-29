/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MediaItem, StatusFilter, DateRangeFilter, SizeFilter, DimensionFilter, SortOption } from "../types";

// Helper to check if artwork has any asset matching a specific media type
function hasMediaType(item: MediaItem, targetType: 'image' | 'video'): boolean {
    // Check if artwork has multiple assets
    if (!item.allAssets || item.allAssets.length === 0) {
        // Fallback to checking primary asset type
        return item.type === targetType;
    }

    // Check if ANY asset in the artwork matches the target type
    return item.allAssets.some((asset: any) => {
        const isVideo = asset.type === 'video' || asset.mimeType?.startsWith('video/');
        const isImage = asset.type === 'image' || asset.mimeType?.startsWith('image/');
        
        if (targetType === 'video') {
            return isVideo;
        }
        if (targetType === 'image') {
            return isImage;
        }
        return false;
    });
}

export function filterMediaItems(
    items: MediaItem[],
    searchQuery: string,
    mediaTypeFilter: 'all' | 'image' | 'video',
    statusFilter: StatusFilter,
    dateRangeFilter: DateRangeFilter,
    sizeFilter: SizeFilter,
    dimensionFilter: DimensionFilter,
    sortOption: SortOption
): MediaItem[] {
    let filtered = items.filter(item => {
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesSearch =
                item.artworkTitle.toLowerCase().includes(query) ||
                item.originalFilename.toLowerCase().includes(query);
            if (!matchesSearch) return false;
        }

        // Media type filter - check if artwork has ANY asset matching the type
        if (mediaTypeFilter !== 'all') {
            if (!hasMediaType(item, mediaTypeFilter)) {
                return false;
            }
        }

        // Status filter
        if (statusFilter !== 'all' && item.artworkStatus !== statusFilter) {
            return false;
        }

        // Date range filter
        if (dateRangeFilter !== 'all') {
            const itemDate = new Date(item.createdAt);
            const now = new Date();
            const diffTime = now.getTime() - itemDate.getTime();
            const diffDays = diffTime / (1000 * 60 * 60 * 24);

            switch (dateRangeFilter) {
                case 'today':
                    if (diffDays >= 1) return false;
                    break;
                case 'week':
                    if (diffDays >= 7) return false;
                    break;
                case 'month':
                    if (diffDays >= 30) return false;
                    break;
                case 'year':
                    if (diffDays >= 365) return false;
                    break;
            }
        }

        // File size filter
        if (sizeFilter !== 'all') {
            const sizeMB = item.sizeBytes / (1024 * 1024);
            switch (sizeFilter) {
                case 'small':
                    if (sizeMB >= 1) return false;
                    break;
                case 'medium':
                    if (sizeMB < 1 || sizeMB >= 10) return false;
                    break;
                case 'large':
                    if (sizeMB < 10) return false;
                    break;
            }
        }

        // Dimension filter (for images)
        if (dimensionFilter !== 'all' && item.type === 'image' && item.width && item.height) {
            const maxDimension = Math.max(item.width, item.height);
            switch (dimensionFilter) {
                case 'small':
                    if (maxDimension >= 1000) return false;
                    break;
                case 'medium':
                    if (maxDimension < 1000 || maxDimension >= 2000) return false;
                    break;
                case 'large':
                    if (maxDimension < 2000) return false;
                    break;
            }
        }

        return true;
    });

    // Sort items
    filtered = [...filtered].sort((a, b) => {
        switch (sortOption) {
            case 'newest':
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            case 'oldest':
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            case 'largest':
                return (b.sizeBytes || 0) - (a.sizeBytes || 0);
            case 'smallest':
                return (a.sizeBytes || 0) - (b.sizeBytes || 0);
            case 'name-asc':
                return a.artworkTitle.localeCompare(b.artworkTitle);
            case 'name-desc':
                return b.artworkTitle.localeCompare(a.artworkTitle);
            default:
                return 0;
        }
    });

    return filtered;
}

