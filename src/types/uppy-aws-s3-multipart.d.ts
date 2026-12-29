/* eslint-disable @typescript-eslint/no-explicit-any */
declare module '@uppy/aws-s3' {
    import type { Plugin } from '@uppy/core';

    interface AwsS3Options {
        // Multipart options (when shouldUseMultipart is true or returns true)
        shouldUseMultipart?: boolean | ((file: any) => boolean);
        createMultipartUpload?: (file: any) => Promise<{ uploadId: string; key: string }>;
        listParts?: (file: any, options: { uploadId: string; key: string }) => Promise<Array<{ number: number; url: string }>>;
        completeMultipartUpload?: (file: any, options: { uploadId: string; key: string; parts: Array<{ number: number; etag: string }> }) => Promise<{ location: string; key: string }>;
        abortMultipartUpload?: (file: any, options: { uploadId: string; key: string }) => Promise<void>;
        
        // Regular S3 upload options
        getUploadParameters?: (file: any) => Promise<{ method: string; url: string; fields?: Record<string, string>; headers?: Record<string, string> }>;
        
        // Common options
        limit?: number;
        retryDelays?: number[];
        companionHeaders?: Record<string, string>;
        allowedMetaFields?: string[];
    }

    class AwsS3 extends Plugin<AwsS3Options> {
        constructor(uppy: any, opts: AwsS3Options);
    }

    export default AwsS3;
}
