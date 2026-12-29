import type { Artwork, ArtworkAsset } from '@/api/admin/types';

/**
 * Get the primary asset from an artwork
 */
export function getPrimaryAsset(artwork: Artwork | null | undefined): ArtworkAsset | null {
    if (!artwork?.assets || artwork.assets.length === 0) return null;
    const primaryIndex = artwork.primaryAssetIndex ?? 0;
    return artwork.assets[primaryIndex] || artwork.assets[0];
}

/**
 * Get display URL for an artwork (primary asset)
 */
export function getDisplayAssetUrl(artwork: Artwork | null | undefined, useWatermark = false): string {
    const primaryAsset = getPrimaryAsset(artwork);
    if (!primaryAsset) return '';

    if (useWatermark && primaryAsset.watermarkedUrl) {
        return primaryAsset.watermarkedUrl;
    }
    return primaryAsset.url || primaryAsset.watermarkedUrl || '';
}

/**
 * Check if artwork has multiple assets
 */
export function hasMultipleAssets(artwork: Artwork | null | undefined): boolean {
    if (!artwork) return false;
    // Use backend helper field if available, otherwise calculate
    if (artwork.hasMultipleAssets !== undefined) {
        return artwork.hasMultipleAssets;
    }
    return (artwork.assets?.length ?? 0) > 1;
}

/**
 * Get total asset count
 */
export function getTotalAssets(artwork: Artwork | null | undefined): number {
    if (!artwork) return 0;
    // Use backend helper field if available, otherwise calculate
    if (artwork.totalAssets !== undefined) {
        return artwork.totalAssets;
    }
    return artwork.assets?.length ?? 0;
}

