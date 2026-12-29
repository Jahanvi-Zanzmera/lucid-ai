/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * S3 Direct Upload Service
 * Handles direct-to-S3 uploads using presigned URLs to bypass Vercel's 4.5MB body limit
 */

import { s3UploadApi } from '@/api/common/s3Upload';

const MULTIPART_THRESHOLD = 50 * 1024 * 1024; // 50MB - use multipart for files larger than this
const CHUNK_SIZE = 16 * 1024 * 1024; // 16MB chunks to lower failure probability
const MAX_CONCURRENT_UPLOADS = 4; // Keep concurrency moderate for reliability
const MAX_UPLOAD_RETRIES = 5; // More retries for transient failures
const RETRY_BACKOFF_BASE = 1500; // 1.5s base backoff

export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}

export interface UploadOptions {
    file: File;
    folder?: string;
    metadata?: Record<string, string>;
    onProgress?: (progress: UploadProgress) => void;
}

export interface UploadResult {
    key: string;
    url: string;
}

/**
 * Utility function to clean S3 URLs by removing query parameters
 * @param url The S3 URL to clean
 * @returns The clean URL without query parameters
 */
export function cleanS3Url(url: string): string {
    if (!url) return url;

    // Remove query parameters if they exist
    if (url.includes('?')) {
        return url.split('?')[0];
    }

    return url;
}

/**
 * Upload a file directly to S3 using presigned URL
 * For files > 100MB, automatically uses multipart upload
 */
export async function uploadToS3(options: UploadOptions): Promise<UploadResult> {
    const { file, folder, metadata, onProgress } = options;

    // Use multipart for large files
    if (file.size > MULTIPART_THRESHOLD) {
        return uploadMultipartToS3(options);
    }

    // Use simple presigned POST for smaller files
    return uploadSimpleToS3(options);
}

/**
 * Simple presigned POST upload (for files < 100MB)
 */
async function uploadSimpleToS3(options: UploadOptions): Promise<UploadResult> {
    const { file, folder, metadata, onProgress } = options;

    // Get presigned URL from backend
    const response = await s3UploadApi.getPresignedUploadUrl({
        filename: file.name,
        contentType: file.type,
        folder,
        metadata
    });

    if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get presigned URL');
    }

    const { url: presignedUrl, key, fields } = response.data;

    // Create FormData for POST request
    // IMPORTANT: For S3 presigned POST, fields must be in specific order
    // 1. All policy fields (key, policy, x-amz-*, etc.)
    // 2. Content-Type and metadata
    // 3. File MUST be last
    const formData = new FormData();

    // Verify key exists
    if (!fields || !fields.key) {
        throw new Error('Presigned POST fields missing required "key" field');
    }

    // Add all fields from presigned POST in the correct order
    // S3 is very picky about field order in presigned POST requests
    if (fields) {
        // First add the key field (MUST be first for S3)
        formData.append('key', fields.key);

        // Then add the policy field (MUST be second for S3)
        if (fields.policy) {
            formData.append('policy', fields.policy);
        }

        // Then add the x-amz-algorithm field (if present)
        if (fields['x-amz-algorithm']) {
            formData.append('x-amz-algorithm', fields['x-amz-algorithm']);
        }

        // Then add the x-amz-credential field (if present)
        if (fields['x-amz-credential']) {
            formData.append('x-amz-credential', fields['x-amz-credential']);
        }

        // Then add the x-amz-date field (if present)
        if (fields['x-amz-date']) {
            formData.append('x-amz-date', fields['x-amz-date']);
        }

        // Then add the x-amz-security-token field (if present)
        if (fields['x-amz-security-token']) {
            formData.append('x-amz-security-token', fields['x-amz-security-token']);
        }

        // Then add the x-amz-signature field (if present)
        if (fields['x-amz-signature']) {
            formData.append('x-amz-signature', fields['x-amz-signature']);
        }

        // Add any remaining fields except Content-Type (which should be after policy fields)
        Object.entries(fields).forEach(([fieldKey, fieldValue]) => {
            if (![
                'key', 'policy', 'x-amz-algorithm', 'x-amz-credential',
                'x-amz-date', 'x-amz-security-token', 'x-amz-signature',
                'Content-Type'
            ].includes(fieldKey)) {
                formData.append(fieldKey, fieldValue as string);
            }
        });

        // Add Content-Type last before the file (if present)
        if (fields['Content-Type']) {
            formData.append('Content-Type', fields['Content-Type']);
        }
    }

    // Add the file last (CRITICAL: file must be the last field in presigned POST)
    formData.append('file', file);

    // Debug: Log form data keys for troubleshooting

    // Upload to S3
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        if (onProgress) {
            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable) {
                    onProgress({
                        loaded: e.loaded,
                        total: e.total,
                        percentage: Math.round((e.loaded / e.total) * 100)
                    });
                }
            });
        }

        xhr.addEventListener('load', () => {
            if (xhr.status === 200 || xhr.status === 204) {
                // For presigned POST, the URL is already the S3 bucket URL
                // Extract the base URL (bucket URL) from the presigned URL
                const urlObj = new URL(presignedUrl);
                const baseUrl = `${urlObj.protocol}//${urlObj.host}`;

                // Construct the final URL without query parameters
                // This ensures we store only the direct object URL in the database
                const rawUrl = `${baseUrl}/${key}`;
                const cleanUrl = cleanS3Url(rawUrl);

                resolve({
                    key,
                    url: cleanUrl
                });
            } else {
                // Enhanced error logging for debugging
                console.error(`S3 Upload failed with status ${xhr.status}`);
                console.error('Response:', xhr.responseText);
                try {
                    const errorDetails = xhr.responseText ? JSON.parse(xhr.responseText) : {};
                    console.error('Error details:', errorDetails);
                } catch (e) {
                    console.error('Raw response:', xhr.responseText);
                }
                reject(new Error(`Upload failed with status ${xhr.status}`));
            }
        });

        xhr.addEventListener('error', (e) => {
            console.error('S3 Upload network error:', e);
            reject(new Error('Upload failed due to network error'));
        });

        xhr.addEventListener('abort', () => {
            console.warn('S3 Upload was aborted');
            reject(new Error('Upload was aborted'));
        });

        xhr.open('POST', presignedUrl);

        // Add timeout handling
        xhr.timeout = 900000; // 15 minutes timeout (900 seconds)
        xhr.ontimeout = () => {
            console.error('S3 Upload timed out');
            reject(new Error('Upload timed out after 15 minutes'));
        };

        // Send the form data
        xhr.send(formData);
    });
}

/**
 * Multipart upload (for files > 100MB)
 */
async function uploadMultipartToS3(options: UploadOptions): Promise<UploadResult> {
    const { file, folder, metadata, onProgress } = options;

    // Initialize multipart upload
    const initResponse = await s3UploadApi.initializeMultipartUpload({
        filename: file.name,
        contentType: file.type,
        folder,
        metadata,
        fileSize: file.size
    });

    if (!initResponse.success || !initResponse.data) {
        throw new Error(initResponse.message || 'Failed to initialize multipart upload');
    }

    const { uploadId, key } = initResponse.data;

    // Calculate number of parts
    const totalParts = Math.ceil(file.size / CHUNK_SIZE);
    const parts: Array<{ ETag: string; PartNumber: number }> = [];
    const uploadedBytes = 0;
    const progressLock = { value: 0 }; // Thread-safe progress tracking

    try {
        // OPTIMIZATION: Generate all part URLs in a single batch request (faster than individual requests)
        const partNumbers = Array.from({ length: totalParts }, (_, i) => i + 1);

        const batchResponse = await s3UploadApi.getMultipartPartUrlsBatch({
            key,
            uploadId,
            partNumbers
        });

        if (!batchResponse.success || !batchResponse.data) {
            throw new Error(batchResponse.message || 'Failed to get part URLs batch');
        }

        const partUrls = batchResponse.data.partUrls || [];
        if (partUrls.length !== totalParts) {
            throw new Error(`Mismatch in part URLs returned (${partUrls.length}/${totalParts})`);
        }

        // OPTIMIZATION: Upload parts concurrently with controlled concurrency
        const uploadPart = async (partNumber: number, partUrl: string): Promise<{ ETag: string; PartNumber: number }> => {
            const start = (partNumber - 1) * CHUNK_SIZE;
            const end = Math.min(start + CHUNK_SIZE, file.size);
            const chunk = file.slice(start, end);

            // Upload the chunk using PUT with retry/backoff
            const attemptUpload = async (attempt: number): Promise<Response> => {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 900000); // 15 minutes timeout
                try {
                    const res = await fetch(partUrl, {
                        method: 'PUT',
                        body: chunk,
                        // Do not set Content-Type header; presigned URL may not expect it for multipart parts
                        // NOTE: keepalive cannot be used with streaming/large bodies in browsers (fails with TypeError)
                        // so we omit it here for multipart uploads.
                        mode: 'cors',
                        cache: 'no-store',
                        signal: controller.signal
                    });
                    clearTimeout(timeoutId);
                    if (!res.ok) {
                        const errorText = await res.text();
                        throw new Error(`Failed to upload part ${partNumber}: ${res.status} ${errorText}`);
                    }
                    return res;
                } catch (error: unknown) {
                    clearTimeout(timeoutId);
                    // Retry on network errors / abort / fetch failures up to MAX_UPLOAD_RETRIES
                    if (attempt < MAX_UPLOAD_RETRIES) {
                        const delay = RETRY_BACKOFF_BASE * Math.pow(2, attempt);
                        console.warn(`Retrying upload of part ${partNumber} (attempt ${attempt + 1}/${MAX_UPLOAD_RETRIES + 1}) after ${delay}ms`, error);
                        await new Promise(res => setTimeout(res, delay));
                        return attemptUpload(attempt + 1);
                    }
                    if (error instanceof Error && error.name === 'AbortError') {
                        throw new Error(`Upload of part ${partNumber} timed out after 15 minutes`);
                    }
                    throw new Error(`Upload failed for part ${partNumber}: ${error instanceof Error ? error.message : String(error)}`);
                }
            };

            const uploadResponse = await attemptUpload(0);

            // Get ETag from response headers
            const etag = uploadResponse.headers.get('ETag')?.replace(/"/g, '') || '';
            if (!etag) {
                throw new Error(`Missing ETag for part ${partNumber}`);
            }

            // Update progress atomically
            const chunkSize = chunk.size;
            progressLock.value += chunkSize;
            const currentProgress = progressLock.value;

            // Update progress callback
            if (onProgress) {
                onProgress({
                    loaded: currentProgress,
                    total: file.size,
                    percentage: Math.round((currentProgress / file.size) * 100)
                });
            }

            return {
                ETag: etag,
                PartNumber: partNumber
            };
        };

        // Upload with controlled concurrency (batch processing)
        const uploadQueue: Promise<{ ETag: string; PartNumber: number }>[] = [];

        for (let i = 0; i < partUrls.length; i++) {
            const { partNumber, url } = partUrls[i];

            // Add to queue
            const uploadPromise = uploadPart(partNumber, url).then(result => {
                // Remove from queue when done
                const index = uploadQueue.indexOf(uploadPromise);
                if (index > -1) {
                    uploadQueue.splice(index, 1);
                }
                return result;
            });

            uploadQueue.push(uploadPromise);

            // When we reach max concurrency, wait for one to complete before adding more
            if (uploadQueue.length >= MAX_CONCURRENT_UPLOADS) {
                await Promise.race(uploadQueue);
            }
        }

        // Wait for all remaining uploads to complete
        const uploadedParts = await Promise.all(uploadQueue);
        parts.push(...uploadedParts);

        // Sort parts by part number (required by S3)
        parts.sort((a, b) => a.PartNumber - b.PartNumber);

        // Complete multipart upload
        const completeResponse = await s3UploadApi.completeMultipartUpload({
            key,
            uploadId,
            parts
        });

        if (!completeResponse.success || !completeResponse.data) {
            throw new Error(completeResponse.message || 'Failed to complete multipart upload');
        }

        // Extract the clean URL without query parameters
        const url = completeResponse.data.url;
        const cleanUrl = cleanS3Url(url);


        return {
            key,
            url: cleanUrl
        };
    } catch (error) {
        // Abort multipart upload on error
        try {
            await s3UploadApi.abortMultipartUpload({
                key,
                uploadId
            });
        } catch (abortError) {
            console.error('Failed to abort multipart upload:', abortError);
        }

        throw error;
    }
}

/**
 * Upload multiple files to S3
 */
export async function uploadMultipleToS3(
    files: File[],
    options?: {
        folder?: string;
        metadata?: Record<string, string>;
        onProgress?: (fileIndex: number, progress: UploadProgress) => void;
    }
): Promise<UploadResult[]> {
    const { folder, metadata, onProgress } = options || {};

    const uploadPromises = files.map((file, index) => {
        return uploadToS3({
            file,
            folder,
            metadata,
            onProgress: onProgress ? (progress) => onProgress(index, progress) : undefined
        });
    });

    return Promise.all(uploadPromises);
}

