"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import { artistApi } from "@/api/artist";
import { uploadMultipleToS3, UploadProgress } from "@/utils/s3Upload";

interface UseArtUploadOptions {
    onSuccess?: (artworkId: string) => void;
    onError?: (error: unknown) => void;
}

export interface ArtUploadData {
    title: string;
    description: string;
    orientation: string;
    license: string[];
    categories: string[];
    style?: string;
    model?: string;
    fileSize?: string;
    addToProject?: string;
    toolsUsed?: string;
    realPersonTalent?: string;
    files: File[];
    artworkId?: string; // For update mode
    assetIndex?: number; // For single asset update mode
    removedAssetIndices?: number[]; // For full artwork update: indices of assets to remove
}

export function useArtUpload({ onSuccess, onError }: UseArtUploadOptions = {}) {
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadProgress, setUploadProgress] = useState<Record<number, UploadProgress>>({});

    const uploadArt = useCallback(async (data: ArtUploadData) => {
        const isUpdateMode = !!data.artworkId;
        const isSingleAssetUpdate = isUpdateMode && data.assetIndex !== undefined;

        // For create mode, files are required. For update modes, files are optional (metadata only update)
        if (!isUpdateMode && (!data.files || data.files.length === 0)) {
            toast.error("Please select at least one file to upload");
            return;
        }

        setIsUploading(true);
        setProgress(0);
        setUploadProgress({});

        try {
            let s3Keys: string[] = [];

            // Upload files to S3 first (if provided)
            if (data.files && data.files.length > 0) {
                // toast.info(`Uploading ${data.files.length} file(s) to storage...`);

                // Create a stable progress state object outside of the callback
                const progressState: Record<number, UploadProgress> = {};

                const uploadResults = await uploadMultipleToS3(data.files, {
                    folder: 'artworks',
                    onProgress: (fileIndex, progress) => {
                        // Update our local progress state
                        progressState[fileIndex] = progress;

                        // Update the React state with a new object
                        setUploadProgress({ ...progressState });

                        // Calculate overall progress based on our stable local state
                        const totalFiles = data.files.length;
                        const progressEntries = Object.values(progressState);
                        const completedPercentage = progressEntries.reduce((sum, p) => sum + p.percentage, 0);

                        // Calculate weighted progress (max 95% for upload phase)
                        const overallProgress = Math.min(95, Math.round(completedPercentage / totalFiles * 0.9));
                        setProgress(overallProgress);
                    }
                });

                s3Keys = uploadResults.map(r => r.key);
                // toast.success("Files uploaded successfully!");
            }

            // Create FormData for artwork metadata (no files)
            const formData = new FormData();

            // Add S3 keys instead of files
            if (s3Keys.length > 0) {
                s3Keys.forEach((key) => {
                    formData.append('s3Keys', key);
                });
            }

            // Add form fields
            formData.append('title', data.title);
            formData.append('description', data.description);
            formData.append('orientation', data.orientation);
            // Add license as JSON string (backend expects array)
            formData.append('license', JSON.stringify(data.license));

            // Add categories as JSON string (backend will parse as array)
            if (data.categories && data.categories.length > 0) {
                formData.append('categories', JSON.stringify(data.categories));
            }

            // Add style as JSON string (split comma-separated string first)
            if (data.style) {
                const styleArray = data.style.split(',').map(s => s.trim()).filter(s => s);
                if (styleArray.length > 0) {
                    formData.append('style', JSON.stringify(styleArray));
                }
            }

            // Add model as JSON string (split comma-separated string first)
            if (data.model) {
                const modelArray = data.model.split(',').map(m => m.trim()).filter(m => m);
                if (modelArray.length > 0) {
                    formData.append('model', JSON.stringify(modelArray));
                }
            }

            if (data.fileSize) {
                formData.append('fileSize', data.fileSize);
            }

            if (data.addToProject) {
                formData.append('projectId', data.addToProject);
            }

            if (data.toolsUsed) {
                formData.append('toolsUsed', data.toolsUsed);
            }

            if (data.realPersonTalent) {
                formData.append('realPersonTalent', data.realPersonTalent);
            }

            // Add removed asset indices for full artwork update
            if (data.removedAssetIndices && data.removedAssetIndices.length > 0) {
                formData.append('removedAssetIndices', JSON.stringify(data.removedAssetIndices));
            }

            setProgress(95);

            // Make API call - use single asset update, regular update, or create
            let response;
            if (isSingleAssetUpdate) {
                // For single asset update, ONLY update the single asset file
                // Do NOT call updateArtwork as it would replace all assets
                if (data.files && data.files.length > 0) {
                    const singleAssetFormData = new FormData();

                    // Add S3 key if uploaded directly to S3
                    if (s3Keys.length > 0) {
                        singleAssetFormData.append('s3Keys', JSON.stringify([s3Keys[0]]));
                    } else {
                        // Otherwise, send the file to be uploaded by backend
                        singleAssetFormData.append('file', data.files[0]);
                    }

                    response = await artistApi.updateSingleAsset(data.artworkId!, data.assetIndex!, singleAssetFormData);
                } else {
                    // No file provided, nothing to update (metadata is disabled for single asset updates)
                    return;
                }
            } else if (isUpdateMode) {
                response = await artistApi.updateArtwork(data.artworkId!, formData);
            } else {
                response = await artistApi.createArtwork(formData);
            }

            setProgress(100);

            const successMessage = isSingleAssetUpdate
                ? "Asset updated successfully!"
                : isUpdateMode
                    ? "Artwork updated successfully!"
                    : "Artwork uploaded successfully!";
            toast.success(successMessage);

            const artworkId = isUpdateMode ? data.artworkId! : (response.data.artwork?.id || response.data.id);
            onSuccess?.(artworkId);

            return response.data;

        } catch (error) {
            console.error("❌ Upload failed:", error);
            const errorMessage = error instanceof Error ? error.message : '';
            const timeoutMessage = errorMessage.includes('timed out') ?
                " The upload timed out after 15 minutes. Try uploading smaller files or check your internet connection." :
                " Please try again.";

            toast.error(isUpdateMode ?
                `Failed to update artwork.${timeoutMessage}` :
                `Failed to upload artwork.${timeoutMessage}`);
            onError?.(error);
            throw error;
        } finally {
            setIsUploading(false);
            setProgress(0);
            setUploadProgress({});
        }
    }, [onSuccess, onError]);

    return {
        uploadArt,
        isUploading,
        progress,
        uploadProgress
    };
}