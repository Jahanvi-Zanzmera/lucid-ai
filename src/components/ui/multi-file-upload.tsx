"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export type FileType = "image" | "video" | "all";

export interface UploadedFile {
    file: File;
    preview: string;
    type: "image" | "video";
    id: string;
}

export interface MultiFileUploadProps {
    label?: string;
    acceptedFileTypes?: FileType;
    onFilesChange: (files: UploadedFile[]) => void;
    maxFiles?: number;
    maxSizeInMB?: number;
    className?: string;
    files: UploadedFile[];
}

export default function MultiFileUpload({
    label = "drag or upload work",
    acceptedFileTypes = "all",
    onFilesChange,
    maxFiles = 10,
    maxSizeInMB = 500,
    className,
    files,
}: MultiFileUploadProps) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    // Generate accept attribute based on file type
    const getAcceptString = useCallback(() => {
        switch (acceptedFileTypes) {
            case "image":
                return "image/*";
            case "video":
                return "video/*";
            case "all":
            default:
                return "image/*,video/*";
        }
    }, [acceptedFileTypes]);

    const createFilePreview = useCallback((file: File): Promise<string> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                resolve(reader.result as string);
            };
            reader.readAsDataURL(file);
        });
    }, []);

    const handleFiles = useCallback(async (newFiles: FileList | null) => {
        if (!newFiles || newFiles.length === 0) return;

        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
        const remainingSlots = maxFiles - files.length;

        if (remainingSlots <= 0) {
            alert(`Maximum ${maxFiles} files allowed.`);
            return;
        }

        const filesToProcess = Array.from(newFiles).slice(0, remainingSlots);
        const newUploadedFiles: UploadedFile[] = [];

        for (const file of filesToProcess) {
            // Check file size
            if (file.size > maxSizeInBytes) {
                alert(`File ${file.name} exceeds the maximum size of ${maxSizeInMB}MB.`);
                continue;
            }

            // Check file type
            const fileType = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : null;

            if (!fileType) {
                alert(`File ${file.name} is not a supported file type.`);
                continue;
            }

            if (acceptedFileTypes !== "all" && fileType !== acceptedFileTypes) {
                alert(`File ${file.name} is not a ${acceptedFileTypes} file.`);
                continue;
            }

            const preview = await createFilePreview(file);
            newUploadedFiles.push({
                file,
                preview,
                type: fileType,
                id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
            });
        }

        if (newUploadedFiles.length > 0) {
            onFilesChange([...files, ...newUploadedFiles]);
        }
    }, [files, maxFiles, maxSizeInMB, acceptedFileTypes, createFilePreview, onFilesChange]);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
    }, [handleFiles]);

    const handleClick = useCallback(() => {
        inputRef.current?.click();
    }, []);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        handleFiles(e.target.files);
        // Reset input value to allow selecting the same file again
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }, [handleFiles]);

    return (
        <div className={cn("w-full", className)}>
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleClick}
                className={cn(
                    "w-full aspect-[3/2] bg-mercury border border-night-sky/20 flex items-center justify-center cursor-pointer select-none transition-colors",
                    isDragging && "border-dashed border-tangerine bg-mercury/80"
                )}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept={getAcceptString()}
                    className="hidden"
                    onChange={handleChange}
                    multiple
                />
                <span className="text-[12px] tracking-[0.12em] text-night-sky/80">{label}</span>
            </div>
        </div>
    );
}
