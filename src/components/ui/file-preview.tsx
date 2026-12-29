"use client";

import { useCallback } from "react";
import Image from "next/image";
import { UploadedFile } from "./multi-file-upload";

interface FilePreviewProps {
    files: UploadedFile[];
    onRemove: (id: string) => void;
    className?: string;
}

export default function FilePreview({ files, onRemove, className = "" }: FilePreviewProps) {
    const handleRemove = useCallback((id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        onRemove(id);
    }, [onRemove]);

    if (files.length === 0) {
        return null;
    }

    return (
        <div className={`grid grid-cols-3 gap-3 mt-4 ${className}`}>
            {files.map((file) => (
                <div key={file.id} className="relative group aspect-square">
                    {file.type === "image" ? (
                        <div className="w-full h-full relative overflow-hidden rounded-md">
                            <Image
                                src={file.preview}
                                alt={file.file.name}
                                fill
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div className="w-full h-full relative overflow-hidden rounded-md bg-night-sky/10 flex items-center justify-center">
                            <video
                                src={file.preview}
                                className="max-h-full max-w-full"
                                controls={false}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full bg-night-sky/50 flex items-center justify-center">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M8 5.14V19.14L19 12.14L8 5.14Z" fill="white" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={(e) => handleRemove(file.id, e)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-tangerine text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove file"
                    >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 3L3 9M3 3L9 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-night-sky/60 text-white text-xs py-1 px-2 truncate">
                        {file.file.name}
                    </div>
                </div>
            ))}
        </div>
    );
}
