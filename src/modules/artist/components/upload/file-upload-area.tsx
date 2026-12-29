import Image from "next/image";
import { X } from "lucide-react";
import { useState, useEffect } from "react";
import { FileType } from "@/modules/artist/hooks/use-file-upload";
import { getFileAcceptString, isAllowedImageType } from "@/modules/artist/constants/allowed-file-types";

interface FileUploadAreaProps {
    filePreviews: string[];
    files: File[];
    fileTypes?: FileType[];
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onRemoveFile: (index: number) => void;
    error?: string;
    inputId?: string;
    accept?: string;
    existingImageUrl?: string | null;
    disabled?: boolean;
}

export function FileUploadArea({
    filePreviews,
    files,
    fileTypes = [],
    onFileChange,
    onDrop,
    onDragOver,
    onRemoveFile,
    error,
    inputId = "file-upload",
    accept = getFileAcceptString(),
    existingImageUrl,
    disabled = false
}: FileUploadAreaProps) {
    const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());

    const getFileType = (index: number): FileType => {
        if (fileTypes[index]) {
            return fileTypes[index];
        }
        // Fallback: check file type if fileTypes array is not provided
        const file = files[index];
        if (!file) return 'image';
        return isAllowedImageType(file.type) ? 'image' : 'video';
    };

    const handleImageError = (index: number, src: string) => {
        console.error(`Failed to load image at index ${index}:`, src);
        setImageErrors(prev => new Set(prev).add(index));
    };

    // Calculate optimal grid layout for multiple images
    const calculateGridLayout = (count: number) => {
        if (count <= 2) {
            return { cols: count, rows: 1 };
        } else if (count <= 4) {
            return { cols: 2, rows: Math.ceil(count / 2) };
        } else if (count <= 6) {
            return { cols: 3, rows: Math.ceil(count / 3) };
        } else {
            return { cols: 3, rows: Math.ceil(count / 3) };
        }
    };

    // Reset image errors when filePreviews change (e.g., when editing artwork)
    useEffect(() => {
        setImageErrors(new Set());
    }, [filePreviews, existingImageUrl]);

    return (
        <div className="space-y-6">
            <div
                className={`relative border aspect-[3/2] flex items-center justify-center cursor-pointer overflow-hidden ${error ? 'border-red-500 bg-red-50' : 'border-night-sky/20 bg-mercury'
                    }`}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onClick={() => !disabled && document.getElementById(inputId)?.click()}
            >
                <input
                    id={inputId}
                    type="file"
                    multiple
                    accept={accept}
                    className="hidden"
                    onChange={onFileChange}
                    disabled={disabled}
                />
                {filePreviews.length === 1 ? (
                    <div className="relative w-full h-full">
                        {getFileType(0) === 'video' ? (
                            <div className="relative w-full h-full p-2">
                                <video
                                    src={filePreviews[0]}
                                    className="w-full h-full object-contain"
                                    controls={false}
                                    muted
                                    playsInline
                                />
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemoveFile(0);
                                    }}
                                    className="absolute top-1 right-1 text-white hover:text-tangerine p-1.5 flex items-center justify-center transition-all hover:scale-110 z-20 bg-black/60 rounded-full shadow-lg"
                                    aria-label="Remove file"
                                >
                                    <X size={20} strokeWidth={2.5} />
                                </button>
                            </div>
                        ) : (
                            <div className="relative w-full h-full p-2">
                                {(filePreviews[0] || existingImageUrl) && !imageErrors.has(0) ? (
                                    <Image
                                        src={filePreviews[0] || existingImageUrl || ''}
                                        alt="Preview"
                                        fill
                                        className="object-contain"
                                        unoptimized
                                        onError={() => handleImageError(0, filePreviews[0] || existingImageUrl || '')}
                                    />
                                ) : (filePreviews[0] || existingImageUrl) && imageErrors.has(0) ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={filePreviews[0] || existingImageUrl || ''}
                                        alt="Preview"
                                        className="w-full h-full object-contain"
                                        onError={() => {
                                            console.error('Fallback img also failed to load');
                                        }}
                                    />
                                ) : null}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemoveFile(0);
                                    }}
                                    className="absolute top-1 right-1 text-white hover:text-tangerine p-1.5 flex items-center justify-center transition-all hover:scale-110 z-20 bg-black/60 rounded-full shadow-lg"
                                    aria-label="Remove file"
                                >
                                    <X size={20} strokeWidth={2.5} />
                                </button>
                            </div>
                        )}
                    </div>
                ) : filePreviews.length > 1 && filePreviews.length <= 9 ? (
                    (() => {
                        const { cols } = calculateGridLayout(filePreviews.length);
                        return (
                            <div
                                className="absolute inset-0 p-2 grid"
                                style={{
                                    gridTemplateColumns: `repeat(${cols}, 1fr)`,
                                    gridAutoRows: '1fr',
                                    gap: '8px',
                                }}
                            >
                                {filePreviews.map((preview, index) => (
                                    <div
                                        key={index}
                                        className="relative w-full h-full rounded overflow-hidden"
                                    >
                                        {getFileType(index) === 'video' ? (
                                            <video
                                                src={preview}
                                                className="absolute inset-0 w-full h-full object-cover rounded"
                                                controls={false}
                                                muted
                                                playsInline
                                            />
                                        ) : (
                                            preview && !imageErrors.has(index) ? (
                                                <Image
                                                    src={preview}
                                                    alt={`Preview ${index + 1}`}
                                                    fill
                                                    className="object-cover rounded"
                                                    unoptimized
                                                    onError={() => handleImageError(index, preview)}
                                                />
                                            ) : preview && imageErrors.has(index) ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={preview}
                                                    alt={`Preview ${index + 1}`}
                                                    className="absolute inset-0 w-full h-full object-cover rounded"
                                                    onError={() => {
                                                        console.error('Fallback img also failed to load');
                                                    }}
                                                />
                                            ) : null
                                        )}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRemoveFile(index);
                                            }}
                                            className="absolute top-1 right-1 text-white hover:text-tangerine p-1 flex items-center justify-center transition-all hover:scale-110 z-20 bg-black/60 rounded-full shadow-lg"
                                            aria-label="Remove file"
                                        >
                                            <X size={16} strokeWidth={2.5} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        );
                    })()
                ) : filePreviews.length === 0 && existingImageUrl ? (
                    <div className="relative w-full h-full">
                        {!imageErrors.has(-1) ? (
                            <Image
                                src={existingImageUrl}
                                alt="Existing image"
                                fill
                                className="object-contain p-2"
                                unoptimized
                                onError={() => handleImageError(-1, existingImageUrl)}
                            />
                        ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={existingImageUrl}
                                alt="Existing image"
                                className="w-full h-full object-contain p-2"
                                onError={() => {
                                    console.error('Fallback img also failed to load');
                                }}
                            />
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                            <span className="text-white text-xs">Click to replace</span>
                        </div>
                    </div>
                ) : filePreviews.length === 0 && files.length > 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                            <p className="text-[12px] tracking-[0.12em] text-night-sky/80 font-medium">
                                {files.length} file{files.length > 1 ? 's' : ''} selected
                            </p>
                            <p className="text-[10px] text-night-sky/60 mt-1">
                                Click to add more
                            </p>
                        </div>
                    </div>
                ) : (
                    <span className="text-[12px] tracking-[0.12em] text-night-sky/80">
                        drag or upload work
                    </span>
                )}
            </div>
            {(filePreviews.length > 0 || existingImageUrl) && (
                <div className="flex justify-end -mt-4">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!disabled) {
                                document.getElementById(inputId)?.click();
                            }
                        }}
                        className="text-xs text-tangerine underline hover:text-tangerine/80 transition-colors"
                        disabled={disabled}
                    >
                        upload more
                    </button>
                </div>
            )}
            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
        </div>
    );
}

