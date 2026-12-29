import { ApiResponse } from "./types";
import { createApi } from "./api-factory";

const api = createApi("/common");

export interface PresignedUploadUrlRequest {
    filename: string;
    contentType: string;
    folder?: string;
    metadata?: Record<string, string>;
}

export interface PresignedUploadUrlResponse {
    url: string;
    key: string;
    fields?: Record<string, string>;
}

export interface MultipartUploadInitRequest {
    filename: string;
    contentType: string;
    folder?: string;
    metadata?: Record<string, string>;
    fileSize: number;
}

export interface MultipartUploadInitResponse {
    uploadId: string;
    key: string;
    parts: Array<{ partNumber: number; uploadId: string; presignedUrl: string }>;
}

export interface MultipartPartUrlRequest {
    key: string;
    uploadId: string;
    partNumber: number;
}

export interface MultipartPartUrlResponse {
    url: string;
    partNumber: number;
}

export interface MultipartPartUrlsBatchRequest {
    key: string;
    uploadId: string;
    partNumbers: number[];
}

export interface MultipartPartUrlsBatchResponse {
    partUrls: Array<{ partNumber: number; url: string }>;
}

export interface CompleteMultipartUploadRequest {
    key: string;
    uploadId: string;
    parts: Array<{ ETag: string; PartNumber: number }>;
}

export interface CompleteMultipartUploadResponse {
    key: string;
    url: string;
}

export const s3UploadApi = {
    /**
     * Get presigned URL for direct file upload
     */
    getPresignedUploadUrl: (data: PresignedUploadUrlRequest) =>
        api.post<PresignedUploadUrlResponse>("/upload/presigned-url", data) as Promise<ApiResponse<PresignedUploadUrlResponse>>,

    /**
     * Initialize multipart upload
     */
    initializeMultipartUpload: (data: MultipartUploadInitRequest) =>
        api.post<MultipartUploadInitResponse>("/upload/multipart/init", data) as Promise<ApiResponse<MultipartUploadInitResponse>>,

    /**
     * Get presigned URL for a multipart upload part
     */
    getMultipartPartUrl: (data: MultipartPartUrlRequest) =>
        api.post<MultipartPartUrlResponse>("/upload/multipart/part-url", data) as Promise<ApiResponse<MultipartPartUrlResponse>>,

    /**
     * Get presigned URLs for multiple parts in parallel (OPTIMIZATION)
     */
    getMultipartPartUrlsBatch: (data: MultipartPartUrlsBatchRequest) =>
        api.post<MultipartPartUrlsBatchResponse>("/upload/multipart/part-urls-batch", data) as Promise<ApiResponse<MultipartPartUrlsBatchResponse>>,

    /**
     * Complete multipart upload
     */
    completeMultipartUpload: (data: CompleteMultipartUploadRequest) =>
        api.post<CompleteMultipartUploadResponse>("/upload/multipart/complete", data) as Promise<ApiResponse<CompleteMultipartUploadResponse>>,

    /**
     * Abort multipart upload
     */
    abortMultipartUpload: (data: { key: string; uploadId: string }) =>
        api.post<void>("/upload/multipart/abort", data) as Promise<ApiResponse<void>>,
};

