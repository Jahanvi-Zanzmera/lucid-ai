"use client";

/**
 * UppyUploader Component
 * 
 * Production-ready large file uploader using Uppy + AWS S3 Multipart Upload
 * 
 * Features:
 * - Max 9 files at a time (batch upload)
 * - No compression, no resizing, exact original file binary
 * - Support for large files (100MB - 2GB+)
 * - Multipart upload with 20MB chunks
 * - 4 concurrent part uploads
 * - Progress tracking per file and total
 * - Retry logic enabled
 * - Error handling and display
 * 
 * @param onSuccess - Callback when all files are uploaded successfully
 * @param onError - Callback when upload fails
 * @param maxFiles - Maximum number of files (default: 9)
 * @param allowedFileTypes - Allowed MIME types (default: image/*, video/*)
 * @param folder - S3 folder path (default: 'artworks')
 */

import { useEffect, useRef } from 'react';
import Uppy from '@uppy/core';
import Dashboard from '@uppy/dashboard';
import AwsS3 from '@uppy/aws-s3';
import '@uppy/core/dist/style.css';
import '@uppy/dashboard/dist/style.css';

export interface UppyUploaderProps {
    onSuccess?: (uploadedFiles: UploadedFile[]) => void;
    onError?: (error: Error) => void;
    maxFiles?: number;
    allowedFileTypes?: string[];
    folder?: string;
    disabled?: boolean;
    note?: string;
}

export interface UploadedFile {
    key: string;
    url: string;
    name: string;
    size: number;
    type: string;
}

// Uppy configuration constants
const CHUNK_SIZE = 20 * 1024 * 1024; // 20MB chunks
const CONCURRENCY = 4; // 4 parallel part uploads
const MAX_FILES = 9;
const DEFAULT_FOLDER = 'artworks';

// API base URL - adjust based on your API structure
const getApiBaseUrl = () => {
    if (typeof window !== 'undefined') {
        return process.env.NEXT_PUBLIC_API_BASE_URL || '/api';
    }
    return '/api';
};

export function UppyUploader({
    onSuccess,
    onError,
    maxFiles = MAX_FILES,
    allowedFileTypes = ['image/*', 'video/*'],
    folder = DEFAULT_FOLDER,
    disabled = false,
    note
}: UppyUploaderProps) {
    const uppyRef = useRef<Uppy | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Initialize Uppy instance
        const uppy = new Uppy({
            id: 'uppy-uploader',
            restrictions: {
                maxNumberOfFiles: maxFiles,
                allowedFileTypes: allowedFileTypes,
                // No file size limit - handled by backend
            },
            autoProceed: false, // Manual upload trigger
            debug: process.env.NODE_ENV === 'development',
        });

        // Configure AWS S3 plugin with multipart support
        // @ts-expect-error - AwsS3 plugin type compatibility
        uppy.use(AwsS3, {
            // Always use multipart uploads (equivalent to old @uppy/aws-s3-multipart behavior)
            shouldUseMultipart: true,
            // Backend endpoint for initializing multipart upload
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            createMultipartUpload: async (file: any) => {
                const apiBaseUrl = getApiBaseUrl();

                try {
                    // Get auth token from localStorage or cookie
                    const token = localStorage.getItem('token') ||
                        document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];

                    const response = await fetch(`${apiBaseUrl}/common/upload/multipart/init`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(token && { 'Authorization': `Bearer ${token}` }),
                        },
                        body: JSON.stringify({
                            filename: file.name,
                            contentType: file.type,
                            folder: folder,
                            fileSize: file.size,
                            metadata: {
                                'original-filename': file.name,
                            }
                        }),
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `Failed to initialize upload: ${response.statusText}`);
                    }

                    const result = await response.json();

                    // Backend returns: { success: true, data: { uploadId, key } }
                    // Uppy expects: { uploadId, key }
                    if (!result.success || !result.data) {
                        throw new Error(result.message || 'Failed to initialize upload');
                    }

                    return {
                        uploadId: result.data.uploadId,
                        key: result.data.key,
                    };
                } catch (error) {
                    console.error('Error creating multipart upload:', error);
                    throw error;
                }
            },

            // Backend endpoint for getting presigned URLs for parts
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            listParts: async (file: any, { uploadId, key }: { uploadId: string; key: string }) => {
                const apiBaseUrl = getApiBaseUrl();

                try {
                    const token = localStorage.getItem('token') ||
                        document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];

                    // Calculate number of parts needed
                    const partCount = Math.ceil(file.size / CHUNK_SIZE);
                    const partNumbers = Array.from({ length: partCount }, (_, i) => i + 1);

                    const response = await fetch(`${apiBaseUrl}/common/upload/multipart/part-urls-batch`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(token && { 'Authorization': `Bearer ${token}` }),
                        },
                        body: JSON.stringify({
                            key,
                            uploadId,
                            partNumbers,
                        }),
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `Failed to get part URLs: ${response.statusText}`);
                    }

                    const result = await response.json();

                    // Backend returns: { success: true, data: { partUrls: [...] } }
                    // Uppy expects: Array<{ number, url }>
                    if (!result.success || !result.data || !result.data.partUrls) {
                        throw new Error(result.message || 'Failed to get part URLs');
                    }

                    const partUrls = result.data.partUrls.map((part: { partNumber: number; url: string }) => {
                        // Validate URL format
                        if (!part.url || typeof part.url !== 'string') {
                            throw new Error(`Invalid presigned URL for part ${part.partNumber}`);
                        }

                        // Verify URL is a valid HTTPS URL
                        if (!part.url.startsWith('https://')) {
                            throw new Error(`Presigned URL for part ${part.partNumber} must be HTTPS: ${part.url}`);
                        }

                        // Verify URL contains bucket name (basic validation)
                        const bucketName = 'buck-lucid-ai';
                        if (!part.url.includes(bucketName)) {
                            console.warn(`⚠️ Presigned URL for part ${part.partNumber} may be malformed: ${part.url}`);
                        }

                        return {
                            number: part.partNumber,
                            url: part.url,
                        };
                    });


                    return partUrls;
                } catch (error) {
                    console.error('Error listing parts:', error);
                    throw error;
                }
            },

            // Backend endpoint for completing multipart upload
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            completeMultipartUpload: async (file: any, { uploadId, key, parts }: { uploadId: string; key: string; parts: Array<{ number: number; etag: string }> }) => {
                const apiBaseUrl = getApiBaseUrl();

                try {
                    const token = localStorage.getItem('token') ||
                        document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];

                    const response = await fetch(`${apiBaseUrl}/common/upload/multipart/complete`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(token && { 'Authorization': `Bearer ${token}` }),
                        },
                        body: JSON.stringify({
                            key,
                            uploadId,
                            parts: parts.map((part: { number: number; etag: string }) => ({
                                PartNumber: part.number,
                                ETag: part.etag,
                            })),
                        }),
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `Failed to complete upload: ${response.statusText}`);
                    }

                    const result = await response.json();

                    // Backend returns: { success: true, data: { key, url } }
                    // Uppy expects: { location, key }
                    if (!result.success || !result.data) {
                        throw new Error(result.message || 'Failed to complete upload');
                    }

                    return {
                        location: result.data.url,
                        key: result.data.key,
                    };
                } catch (error) {
                    console.error('Error completing multipart upload:', error);
                    throw error;
                }
            },

            // Backend endpoint for aborting multipart upload
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            abortMultipartUpload: async (file: any, { uploadId, key }: { uploadId: string; key: string }) => {
                const apiBaseUrl = getApiBaseUrl();

                try {
                    const token = localStorage.getItem('token') ||
                        document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];

                    const response = await fetch(`${apiBaseUrl}/common/upload/multipart/abort`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(token && { 'Authorization': `Bearer ${token}` }),
                        },
                        body: JSON.stringify({
                            key,
                            uploadId,
                        }),
                    });

                    if (!response.ok) {
                        console.warn('Failed to abort multipart upload:', response.statusText);
                    }
                } catch (error) {
                    console.error('Error aborting multipart upload:', error);
                    // Don't throw - abort is best effort
                }
            },

            // Multipart upload options
            limit: CONCURRENCY, // Number of concurrent part uploads
            chunkSize: CHUNK_SIZE, // 20MB chunks
            retryDelays: [1000, 3000, 5000], // Retry delays in ms
            companionHeaders: {}, // Additional headers if needed
        });

        // Configure Dashboard UI
        uppy.use(Dashboard, {
            target: containerRef.current || undefined,
            inline: true,
            width: '100%',
            height: 500,
            hideProgressDetails: false,
            note: note || `Upload up to ${maxFiles} files. Large files will be uploaded in parts for better reliability.`,
            proudlyDisplayPoweredByUppy: false,
            showRemoveButtonAfterComplete: true,
            hideUploadButton: false,
            hideCancelButton: false,
            disableStatusBar: false,
            disableInformer: false,
            disableThumbnailGenerator: false,
            disabled: disabled,
            // Locale customization can be added if needed
        });

        // Handle upload success
        uppy.on('complete', (result) => {
            if (result.successful && result.successful.length > 0) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const uploadedFiles: UploadedFile[] = result.successful.map((file: any) => {
                    const response = file.response as { key?: string; location?: string; url?: string } | undefined;
                    return {
                        key: response?.key || file.meta?.key || '',
                        url: response?.location || response?.url || file.meta?.url || '',
                        name: file.name,
                        size: file.size || 0,
                        type: file.type || '',
                    };
                });

                if (onSuccess) {
                    onSuccess(uploadedFiles);
                }
            }
        });

        // Handle upload errors
        uppy.on('upload-error', (file, error) => {
            console.error('Upload error:', error);
            if (onError) {
                onError(error as Error);
            }
        });

        // Handle upload retry
        uppy.on('upload-retry', (fileID) => {
            console.log(`Retrying upload for file: ${fileID}`);
        });

        // Store uppy instance
        uppyRef.current = uppy;

        // Cleanup on unmount
        return () => {
            // @ts-expect-error - close method exists but types may be incomplete
            uppy.close?.({ reason: 'unmount' });
        };
    }, [maxFiles, allowedFileTypes, folder, onSuccess, onError, disabled, note]);

    return (
        <div className="uppy-uploader-container">
            <div ref={containerRef} className="uppy-dashboard-container" />
        </div>
    );
}

