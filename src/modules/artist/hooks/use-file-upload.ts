import { useState, useCallback, useRef, useEffect } from "react";
import { isAllowedFileType, isAllowedImageType } from "@/modules/artist/constants/allowed-file-types";

export type FileType = 'image' | 'video';

export interface FileWithType {
    file: File;
    type: FileType;
    preview: string;
}

const DEFAULT_MAX_FILES = 9;

export interface UseFileUploadOptions {
    maxFiles?: number;
}

export function useFileUpload(options?: UseFileUploadOptions) {
    const maxFiles = options?.maxFiles ?? DEFAULT_MAX_FILES;
    const [files, setFiles] = useState<File[]>([]);
    const [filePreviews, setFilePreviews] = useState<string[]>([]);
    const [fileTypes, setFileTypes] = useState<FileType[]>([]);
    const [fileError, setFileError] = useState<string | null>(null);
    const [existingAssetsCount, setExistingAssetsCount] = useState(0); // Track existing assets
    const [keptOriginalIndices, setKeptOriginalIndices] = useState<number[]>([]); // Track which original asset indices are kept
    // Use ref to track current files for accurate access in callbacks
    const filesRef = useRef<File[]>([]);
    const filePreviewsRef = useRef<string[]>([]);
    const keptOriginalIndicesRef = useRef<number[]>([]);

    // Keep refs in sync with state
    useEffect(() => {
        filesRef.current = files;
    }, [files]);

    useEffect(() => {
        filePreviewsRef.current = filePreviews;
    }, [filePreviews]);

    useEffect(() => {
        keptOriginalIndicesRef.current = keptOriginalIndices;
    }, [keptOriginalIndices]);

    const createFilePreviews = useCallback(async (newFiles: File[]) => {
        const previews: string[] = [];
        const types: FileType[] = [];

        for (const file of newFiles) {
            if (isAllowedFileType(file.type)) {
                const isImage = isAllowedImageType(file.type);
                const preview = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        resolve(e.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                });
                previews.push(preview);
                types.push(isImage ? 'image' : 'video');
            }
        }

        return { previews, types };
    }, []);

    const addFiles = useCallback(async (newFiles: File[]) => {
        if (newFiles.length === 0) return;

        // Filter only allowed image and video file types
        const validFiles = newFiles.filter(file => isAllowedFileType(file.type));

        if (validFiles.length === 0) {
            const rejectedTypes = newFiles
                .filter(file => !isAllowedFileType(file.type))
                .map(file => file.type || file.name.split('.').pop() || 'unknown')
                .filter((type, index, arr) => arr.indexOf(type) === index)
                .slice(0, 3)
                .join(', ');
            setFileError(`File type not supported. Allowed types: JPEG, JPG, PNG, GIF, WebP, MP4, MOV, AVI, WebM.${rejectedTypes ? ` Rejected: ${rejectedTypes}` : ''}`);
            return;
        }

        // Clear any previous errors
        setFileError(null);

        // Calculate total: existing assets (from URLs) + new files being added
        const currentPreviewsCount = filePreviewsRef.current.length;
        const newCount = validFiles.length;
        const totalCount = currentPreviewsCount + newCount;

        if (totalCount > maxFiles) {
            const remaining = maxFiles - currentPreviewsCount;
            const remainingMsg = remaining <= 0
                ? `Maximum ${maxFiles} files allowed. Please remove some files first.`
                : `Maximum ${maxFiles} files allowed. You can add up to ${remaining} more file${remaining > 1 ? 's' : ''}.`;
            setFileError(remainingMsg);

            if (remaining <= 0) {
                return;
            }

            // Add only up to the limit
            const filesToAdd = validFiles.slice(0, remaining);
            const { previews, types } = await createFilePreviews(filesToAdd);
            setFiles(prev => [...prev, ...filesToAdd]);
            setFilePreviews(prev => [...prev, ...previews]);
            setFileTypes(prev => [...prev, ...types]);
            return;
        }

        // Generate previews
        const { previews, types } = await createFilePreviews(validFiles);

        // Always append to existing previews
        setFiles(prev => [...prev, ...validFiles]);
        setFilePreviews(prev => [...prev, ...previews]);
        setFileTypes(prev => [...prev, ...types]);
    }, [createFilePreviews, maxFiles]);

    const replaceFiles = useCallback(async (newFiles: File[]) => {
        // Filter only allowed image and video file types
        const validFiles = newFiles.filter(file => isAllowedFileType(file.type));

        if (validFiles.length === 0) {
            const rejectedTypes = newFiles
                .filter(file => !isAllowedFileType(file.type))
                .map(file => file.type || file.name.split('.').pop() || 'unknown')
                .filter((type, index, arr) => arr.indexOf(type) === index)
                .slice(0, 3)
                .join(', ');
            setFileError(`File type not supported. Allowed types: JPEG, JPG, PNG, GIF, WebP, MP4, MOV, AVI, WebM.${rejectedTypes ? ` Rejected: ${rejectedTypes}` : ''}`);
            return;
        }

        // Check file count limit
        if (validFiles.length > maxFiles) {
            setFileError(`Maximum ${maxFiles} files allowed. Only the first ${maxFiles} files will be added.`);
            // Only keep files up to the limit
            const filesToAdd = validFiles.slice(0, maxFiles);
            setFiles(filesToAdd);
            setFilePreviews([]);
            setFileTypes([]);
            const { previews, types } = await createFilePreviews(filesToAdd);
            setFilePreviews(previews);
            setFileTypes(types);
            return;
        }

        // Clear any previous errors
        setFileError(null);

        setFiles(validFiles);
        setFilePreviews([]);
        setFileTypes([]);
        const { previews, types } = await createFilePreviews(validFiles);
        setFilePreviews(previews);
        setFileTypes(types);
    }, [createFilePreviews, maxFiles]);

    const removeFile = useCallback((index: number) => {
        const currentExistingCount = existingAssetsCount;
        
        // If removing an existing asset (index < existingAssetsCount), remove it from kept indices
        if (index < currentExistingCount) {
            setKeptOriginalIndices(prev => {
                // The keptOriginalIndices array maps display positions to original indices
                // When we remove display index 'index', we need to remove keptOriginalIndices[index]
                if (index < prev.length) {
                    // Get the original index that's being removed for debugging
                    const removedOriginalIndex = prev[index];
                    console.log(`[removeFile] Removing display index ${index}, original index ${removedOriginalIndex}, keptOriginalIndices before:`, prev);
                    // Remove the original index at this position
                    const updated = prev.filter((_, i) => i !== index);
                    console.log(`[removeFile] keptOriginalIndices after:`, updated);
                    return updated;
                }
                console.warn(`[removeFile] Index ${index} out of bounds for keptOriginalIndices (length: ${prev.length})`);
                return prev;
            });
            
            // Decrement existing assets count
            setExistingAssetsCount(prev => prev - 1);
        }

        // Remove from previews (affects both existing and new)
        setFilePreviews(prev => prev.filter((_, i) => i !== index));
        setFileTypes(prev => prev.filter((_, i) => i !== index));

        // If removing a new file (index >= existingAssetsCount), remove from files array
        if (index >= currentExistingCount) {
            setFiles(prev => {
                const fileIndex = index - currentExistingCount;
                return prev.filter((_, i) => i !== fileIndex);
            });
        }

        // Clear error when removing files
        setFileError(null);
    }, [existingAssetsCount]);

    const clearAllFiles = useCallback(() => {
        setFiles([]);
        setFilePreviews([]);
        setFileTypes([]);
        setFileError(null);
        setExistingAssetsCount(0);
        setKeptOriginalIndices([]);
        const fileInput = document.getElementById("file-upload") as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    }, []);

    const setExistingPreviews = useCallback((urls: string[], types?: FileType[]) => {
        const validUrls = urls.filter(url => url);
        setFilePreviews(validUrls);
        setExistingAssetsCount(validUrls.length); // Track how many are existing
        // Initialize kept indices: all original indices are kept initially [0, 1, 2, ..., n-1]
        setKeptOriginalIndices(validUrls.map((_, i) => i));
        if (types) {
            setFileTypes(types);
        } else {
            // Default to 'image' if types not provided (for backward compatibility)
            setFileTypes(validUrls.map(() => 'image'));
        }
        // Clear new files when setting existing previews
        setFiles([]);
    }, []);

    // Calculate removed asset indices: original indices that are NOT in keptOriginalIndices
    const getRemovedAssetIndices = useCallback((originalCount: number): number[] => {
        // Use ref to ensure we have the latest value
        const currentKept = keptOriginalIndicesRef.current;
        const allIndices = Array.from({ length: originalCount }, (_, i) => i);
        const removed = allIndices.filter(idx => !currentKept.includes(idx));
        console.log(`[getRemovedAssetIndices] Original count: ${originalCount}, Kept indices:`, currentKept, `Removed indices:`, removed);
        return removed;
    }, []);

    return {
        files,
        filePreviews,
        fileTypes,
        fileError,
        addFiles,
        replaceFiles,
        removeFile,
        clearAllFiles,
        setExistingPreviews,
        existingAssetsCount,
        getRemovedAssetIndices, // Function to get removed asset indices
    };
}
