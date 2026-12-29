/* eslint-disable @typescript-eslint/no-explicit-any */
export interface MediaItem {
    id: string;
    artworkId: string;
    artworkTitle: string;
    assetIndex?: number;
    assetsCount?: number;
    type: 'image' | 'video';
    url: string;
    watermarkedUrl?: string;
    thumbnailUrl?: string;
    mimeType: string;
    width?: number;
    height?: number;
    sizeBytes: number;
    originalFilename: string;
    createdAt: string;
    artworkStatus: string;
    allAssets?: Array<{ // Store all assets for asset-level management
        type?: 'image' | 'video';
        key: string;
        url?: string;
        mimeType?: string;
        width?: number;
        height?: number;
        durationSeconds?: number;
        thumbnailUrl?: string;
        sizeBytes?: number;
        checksum?: string;
        originalFilename?: string;
        watermarkedKey?: string;
        watermarkedUrl?: string;
        metadata?: Record<string, any>;
    }>;
}

export type ViewMode = 'grid' | 'list';
export type MediaTypeFilter = 'all' | 'image' | 'video';
export type StatusFilter = 'all' | 'draft' | 'published' | 'archived';
export type DateRangeFilter = 'all' | 'today' | 'week' | 'month' | 'year';
export type SizeFilter = 'all' | 'small' | 'medium' | 'large';
export type DimensionFilter = 'all' | 'small' | 'medium' | 'large';
export type SortOption = 'newest' | 'oldest' | 'largest' | 'smallest' | 'name-asc' | 'name-desc';
export type ProjectStatusFilter = 'all' | 'draft' | 'published' | 'archived';
export type ProjectSortOption = 'recent' | 'name' | 'artwork-count';

