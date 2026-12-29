import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { Eye, Video, GripVertical, MoreVertical, Pencil, Archive, FolderMinus, Star } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { MediaItem } from "../types";
import { formatBytes, formatDate } from "@/utils/format";
import { Badge } from "@/components/ui/badge";
import { AssetCountBadge } from "@/components/ui/asset-count-badge";

interface MediaCardProps {
    item: MediaItem;
    isSelected: boolean;
    onSelect: () => void;
    onView: () => void;
    onStatusChange?: (artworkId: string, status: 'draft' | 'published' | 'archived') => void;
    onRemoveFromProject?: (artworkId: string) => void;
    onAddToOverview?: (url: string) => void;
    showRemoveFromProject?: boolean;
}

export default function MediaCard({ item, isSelected, onSelect, onView, onStatusChange, onRemoveFromProject, onAddToOverview, showRemoveFromProject = false }: MediaCardProps) {
    // Use non-watermarked images (artist's own work)
    const displayUrl = item.url;
    const [isDragging, setIsDragging] = useState(false);
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [previewShown, setPreviewShown] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const statusOptionsMap: Record<string, Array<'draft' | 'published' | 'archived'>> = {
        published: ['draft', 'archived'],
        draft: ['published', 'archived'],
        archived: ['published']
    };
    const availableStatusOptions = statusOptionsMap[item.artworkStatus] || ['draft', 'published', 'archived'].filter(status => status !== item.artworkStatus);
    const statusLabelMap: Record<'draft' | 'published' | 'archived', string> = {
        draft: 'Set to Draft',
        published: 'Set to Published',
        archived: 'Set to Archived'
    };

    // Auto-play video for 1 second as preview (videos don't have covers/thumbnails)
    useEffect(() => {
        if (item.type === 'video' && videoRef.current && !previewShown) {
            const video = videoRef.current;

            // Set muted immediately and ensure it stays muted
            const ensureMuted = () => {
                video.muted = true;
                video.volume = 0;
                video.setAttribute('muted', '');
            };

            ensureMuted();

            const handleVolumeChange = () => {
                if (!previewShown) {
                    ensureMuted();
                }
            };

            video.addEventListener('volumechange', handleVolumeChange);

            const playPreview = async () => {
                try {
                    ensureMuted();

                    if (video.readyState >= 2) {
                        ensureMuted();
                        await video.play();
                        ensureMuted();
                        setTimeout(() => {
                            video.pause();
                            video.currentTime = 0;
                            video.removeEventListener('volumechange', handleVolumeChange);
                            setPreviewShown(true);
                        }, 1000);
                    } else {
                        video.addEventListener('loadeddata', async () => {
                            try {
                                ensureMuted();
                                await video.play();
                                ensureMuted();
                                setTimeout(() => {
                                    video.pause();
                                    video.currentTime = 0;
                                    video.removeEventListener('volumechange', handleVolumeChange);
                                    setPreviewShown(true);
                                }, 1000);
                            } catch {
                                video.removeEventListener('volumechange', handleVolumeChange);
                            }
                        }, { once: true });
                    }
                } catch {
                    console.log("Auto-play prevented");
                    video.removeEventListener('volumechange', handleVolumeChange);
                }
            };
            playPreview();

            return () => {
                video.removeEventListener('volumechange', handleVolumeChange);
            };
        }
    }, [item.type, previewShown]);

    return (
        <div
            className={`relative group bg-paper overflow-hidden border-2 transition-all cursor-grab active:cursor-grabbing ${isSelected
                ? 'border-tangerine shadow-lg shadow-tangerine/20'
                : isDragging
                    ? 'border-tangerine/50 opacity-50 scale-95'
                    : 'border-night-sky/10 shadow-sm hover:shadow-lg hover:border-tangerine/30'
                }`}
            draggable
            onDragStart={(e) => {
                // Don't start drag if clicking on checkbox
                const target = e.target as HTMLElement;
                if (
                    target.closest('[data-checkbox-container]') ||
                    target.closest('input[type="checkbox"]') ||
                    target.tagName === 'INPUT'
                ) {
                    e.preventDefault();
                    return;
                }
                setIsDragging(true);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('application/json', JSON.stringify({
                    artworkId: item.artworkId,
                    mediaItemId: item.id
                }));

                // Create custom drag image
                const dragImage = e.currentTarget.cloneNode(true) as HTMLElement;
                dragImage.style.transform = 'rotate(5deg)';
                dragImage.style.opacity = '0.9';
                document.body.appendChild(dragImage);
                dragImage.style.position = 'absolute';
                dragImage.style.top = '-1000px';
                e.dataTransfer.setDragImage(dragImage, e.currentTarget.offsetWidth / 2, e.currentTarget.offsetHeight / 2);
                setTimeout(() => document.body.removeChild(dragImage), 0);
            }}
            onDragEnd={() => {
                setIsDragging(false);
            }}
        >
            {/* Drag Handle */}
            <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="p-1.5 bg-paper backdrop-blur-sm rounded shadow-md">
                    <GripVertical className="w-4 h-4 text-night-sky/60" />
                </div>
            </div>

            {/* Selection Checkbox */}
            <div
                data-checkbox-container
                className="absolute top-2 left-2 z-20 p-1"
                onMouseDown={(e) => {
                    e.stopPropagation();
                }}
                onClick={(e) => {
                    e.stopPropagation();
                }}
            >
                <Checkbox
                    id={`media-card-${item.id}`}
                    label=""
                    checked={isSelected}
                    onChange={(e) => {
                        e.stopPropagation();
                        onSelect();
                    }}
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                    onMouseDown={(e) => {
                        e.stopPropagation();
                    }}
                    className="m-0 [&_label]:hidden [&_input]:w-7 [&_input]:h-7 [&_input]:shadow-lg [&_input]:backdrop-blur-sm [&_input]:bg-paper [&_input]:scale-95 group-hover:[&_input]:scale-100 [&_input]:transition-transform [&_input]:cursor-pointer [&_input]:relative [&_input]:z-10"
                />
            </div>

            {/* Media Preview */}
            <div
                className="aspect-square relative cursor-pointer bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden"
                onClick={(e) => {
                    // Don't trigger view if clicking on checkbox area
                    const target = e.target as HTMLElement;
                    if (
                        target.closest('[data-checkbox-container]') ||
                        target.closest('input[type="checkbox"]') ||
                        target.closest('label') ||
                        target.tagName === 'INPUT' ||
                        target.tagName === 'LABEL'
                    ) {
                        return;
                    }
                    onView();
                }}
            >
                {/* Asset count badge */}
                <AssetCountBadge count={item.assetsCount ?? 1} />
                {item.type === 'image' ? (
                    <Image
                        src={displayUrl}
                        alt={item.artworkTitle}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        priority
                    />
                ) : (
                    <>
                        {!videoLoaded && (
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-300 to-gray-200 animate-pulse flex items-center justify-center z-0">
                                <Video className="w-12 h-12 text-gray-400" />
                            </div>
                        )}
                        <video
                            ref={videoRef}
                            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 z-10 pointer-events-none ${videoLoaded ? "opacity-100" : "opacity-0"}`}
                            src={item.url}
                            playsInline
                            preload="metadata"
                            muted
                            onLoadedData={() => setVideoLoaded(true)}
                            onError={() => setVideoLoaded(true)}
                        />
                    </>
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onView();
                                }}
                                className="p-3 bg-paper backdrop-blur-sm rounded-full hover:bg-paper hover:scale-110 transition-all shadow-lg"
                                title="View"
                            >
                                <Eye className="w-5 h-5 text-night-sky" />
                            </button>
                            {onStatusChange && availableStatusOptions.length > 0 && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            onClick={(e) => e.stopPropagation()}
                                            className="p-3 bg-paper backdrop-blur-sm rounded-full hover:bg-paper hover:scale-110 transition-all shadow-lg"
                                            title="Change Status"
                                        >
                                            <MoreVertical className="w-5 h-5 text-night-sky" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                        {availableStatusOptions.map((statusOption) => (
                                            <DropdownMenuItem
                                                key={statusOption}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onStatusChange?.(item.artworkId, statusOption);
                                                }}
                                            >
                                                {statusOption === 'draft' && <Pencil className="w-4 h-4 mr-2" />}
                                                {statusOption === 'published' && <Eye className="w-4 h-4 mr-2" />}
                                                {statusOption === 'archived' && <Archive className="w-4 h-4 mr-2" />}
                                                {statusLabelMap[statusOption]}
                                            </DropdownMenuItem>
                                        ))}
                                        {onAddToOverview && (
                                            <>
                                                <div className="h-px bg-night-sky/10 my-1" />
                                                <DropdownMenuItem
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onAddToOverview(item.url);
                                                    }}
                                                    className="text-night-sky focus:text-night-sky"
                                                >
                                                    <Star className="w-4 h-4 mr-2" />
                                                    Add to my overview
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                        {showRemoveFromProject && onRemoveFromProject && (
                                            <>
                                                <div className="h-px bg-night-sky/10 my-1" />
                                                <DropdownMenuItem
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onRemoveFromProject(item.artworkId);
                                                    }}
                                                    className="text-tangerine focus:text-tangerine"
                                                >
                                                    <FolderMinus className="w-4 h-4 mr-2" />
                                                    Remove from Project
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>
                    </div>
                </div>

                {/* Type Badge */}
                <div className="absolute bottom-3 right-3 z-10">
                    <div className={`px-2.5 py-1  border-1 text-xs font-semibold backdrop-blur-md ${item.type === 'image'
                        ? 'border-night-sky text-night-sky bg-paper'
                        : 'border-tangerine text-tangerine bg-paper'
                        }`}>
                        {item.type === 'image' ? 'IMG' : 'VID'}
                    </div>
                </div>
            </div>

            {/* Info Footer */}
            <div className="p-3 bg-paper border-t border-night-sky/5">
                <p className="text-sm text-night-sky font-semibold truncate mb-1" title={item.artworkTitle}>
                    {item.artworkTitle}
                </p>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between text-xs gap-1 md:gap-2">
                    <span className="text-night-sky/60 font-medium whitespace-nowrap">{formatBytes(item.sizeBytes)}</span>
                    <span className="text-night-sky/60 font-medium whitespace-nowrap">{formatDate(item.createdAt)}</span>
                    <span className="text-night-sky/60 font-medium whitespace-nowrap">
                        {(item.artworkStatus === 'draft' && <Badge variant="destructive">Draft</Badge>)}
                        {(item.artworkStatus === 'published' && <Badge variant="default">Published</Badge>)}
                        {(item.artworkStatus === 'archived' && <Badge variant="outline">Archived</Badge>)}
                    </span>
                    {item.width && item.height && (
                        <span className="text-night-sky/50 whitespace-nowrap">
                            {item.width}×{item.height}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

