import { ArtworkAsset } from './artwork-details.types';

/**
 * Checks if an asset is a video based on type or URL extension
 */
export function isVideoAsset(asset: { type?: string; url?: string }): boolean {
    if (asset.type === 'video') return true;
    if (!asset.url) return false;
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv', '.m4v', '.3gp', '.ogv'];
    const lowerUrl = asset.url.toLowerCase();
    return videoExtensions.some(ext => lowerUrl.includes(ext));
}

/**
 * Gets the display URL for an asset
 * For videos: if watermarkedUrl is null/undefined/empty/missing, use url
 * For images: prefer watermarkedUrl, fallback to url if watermarkedUrl is null/undefined/empty
 */
export function getAssetDisplayUrl(asset: { type?: string; url?: string; watermarkedUrl?: string }): string {
    if (!asset) return "";

    const isVideo = isVideoAsset(asset);

    // Check if watermarkedUrl is valid (not null, undefined, or empty string)
    const hasValidWatermarkedUrl = asset.watermarkedUrl && asset.watermarkedUrl.trim() !== '';

    if (isVideo) {
        // For videos: if watermarkedUrl is null, undefined, empty, or missing, use url
        if (!hasValidWatermarkedUrl) {
            return asset.url || "";
        }
        return asset.watermarkedUrl || "";
    } else {
        // For images: prefer watermarkedUrl, fallback to url if watermarkedUrl is invalid
        if (hasValidWatermarkedUrl) {
            return asset.watermarkedUrl || "";
        }
        return asset.url || "";
    }
}

/**
 * Formats a date string to a readable format
 */
export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * Extracts PPI from technicalMetadata or fileSize string
 */
export function getPPI(asset: ArtworkAsset, fileSize?: string): number {
    // First check technicalMetadata
    if (asset?.technicalMetadata?.ppi) {
        return asset.technicalMetadata.ppi;
    }
    if (asset?.technicalMetadata?.dpi) {
        return asset.technicalMetadata.dpi;
    }

    // Then check fileSize string
    if (fileSize) {
        const fileSizeLower = fileSize.toLowerCase();
        if (fileSizeLower.includes('300ppi') || fileSizeLower.includes('300 ppi')) {
            return 300;
        }
        if (fileSizeLower.includes('72ppi') || fileSizeLower.includes('72 ppi')) {
            return 72;
        }
        // Try to extract any number followed by "ppi" or "dpi"
        const ppiMatch = fileSizeLower.match(/(\d+)\s*(?:ppi|dpi)/);
        if (ppiMatch) {
            return parseInt(ppiMatch[1], 10);
        }
    }

    // Default to 300 if nothing found
    return 300;
}

/**
 * Calculates image dimensions in inches
 */
export function calculateDimensionsInInches(
    width: number,
    height: number,
    ppi: number
): { widthInches: string; heightInches: string } {
    const widthInches = width > 0 ? (width / ppi).toFixed(2) : '0';
    const heightInches = height > 0 ? (height / ppi).toFixed(2) : '0';
    return { widthInches, heightInches };
}

/**
 * Formats duration years to a human-readable string
 * Returns a human-readable duration string (e.g., "1 year", "2 years")
 */
export function formatDurationYears(durationYears?: number | null): string {
    if (!durationYears || durationYears <= 0) {
        return "N/A";
    }
    return durationYears === 1 ? "1 year" : `${durationYears} years`;
}

