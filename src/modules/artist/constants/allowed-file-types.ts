/**
 * Allowed file MIME types - must match backend validation
 * Backend location: backend/src/controller/artist/createArtwork.ts
 */

export const ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
] as const;

export const ALLOWED_VIDEO_TYPES = [
    'video/mp4',
    'video/mov',
    'video/avi',
    'video/webm'
] as const;

export const ALLOWED_FILE_TYPES = [
    ...ALLOWED_IMAGE_TYPES,
    ...ALLOWED_VIDEO_TYPES
] as const;

export type AllowedImageType = typeof ALLOWED_IMAGE_TYPES[number];
export type AllowedVideoType = typeof ALLOWED_VIDEO_TYPES[number];
export type AllowedFileType = typeof ALLOWED_FILE_TYPES[number];

/**
 * Check if a file MIME type is allowed
 */
export function isAllowedFileType(mimeType: string): boolean {
    return ALLOWED_FILE_TYPES.includes(mimeType as AllowedFileType);
}

/**
 * Check if a file is an allowed image type
 */
export function isAllowedImageType(mimeType: string): boolean {
    return ALLOWED_IMAGE_TYPES.includes(mimeType as AllowedImageType);
}

/**
 * Check if a file is an allowed video type
 */
export function isAllowedVideoType(mimeType: string): boolean {
    return ALLOWED_VIDEO_TYPES.includes(mimeType as AllowedVideoType);
}

/**
 * Get the accept attribute string for file input
 */
export function getFileAcceptString(): string {
    return ALLOWED_FILE_TYPES.join(',');
}

