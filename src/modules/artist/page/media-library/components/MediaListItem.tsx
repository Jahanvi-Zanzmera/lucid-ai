import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { Eye, Video, Calendar, GripVertical, MoreVertical, Pencil, Archive, FolderMinus, Star } from "lucide-react";
import { Button } from "@/components/ui";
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

interface MediaListItemProps {
    item: MediaItem;
    isSelected: boolean;
    onSelect: () => void;
    onView: () => void;
    onStatusChange?: (artworkId: string, status: 'draft' | 'published' | 'archived') => void;
    onRemoveFromProject?: (artworkId: string) => void;
    onAddToOverview?: (url: string) => void;
    showRemoveFromProject?: boolean;
}

export default function MediaListItem({ item, isSelected, onSelect, onView, onStatusChange, onRemoveFromProject, onAddToOverview, showRemoveFromProject = false }: MediaListItemProps) {
    // Use non-watermarked images (artist's own work)
    const displayUrl = item.thumbnailUrl || item.url;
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
            className={`group flex items-center gap-2 md:gap-4 p-2 md:p-4 bg-paper rounded-lg border transition-all cursor-grab active:cursor-grabbing ${isSelected
                ? 'border-tangerine bg-tangerine/5'
                : isDragging
                    ? 'border-tangerine/50 opacity-50 scale-[0.98]'
                    : 'border-night-sky/10 hover:border-tangerine/30'
                }`}
            draggable
            onDragStart={(e) => {
                setIsDragging(true);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('application/json', JSON.stringify({
                    artworkId: item.artworkId,
                    mediaItemId: item.id
                }));
            }}
            onDragEnd={() => {
                setIsDragging(false);
            }}
        >
            {/* Drag Handle - Hidden on mobile */}
            <div className="hidden md:flex flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="w-4 h-4 text-night-sky/40" />
            </div>

            {/* Checkbox */}
            <div className="flex-shrink-0">
                <Checkbox
                    id={`media-list-${item.id}`}
                    label=""
                    checked={isSelected}
                    onChange={onSelect}
                    className="m-0 [&_label]:hidden"
                />
            </div>

            {/* Thumbnail */}
            <div
                className="w-12 h-12 md:w-16 md:h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0 cursor-pointer relative"
                onClick={onView}
            >
                {/* Asset count badge */}
                <AssetCountBadge count={item.assetsCount ?? 1} className="top-1 right-1" />
                {item.type === 'image' ? (
                    <Image
                        src={displayUrl}
                        alt={item.artworkTitle}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <>
                        {!videoLoaded && (
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-300 to-gray-200 animate-pulse flex items-center justify-center">
                                <Video className="w-4 h-4 text-gray-500" />
                            </div>
                        )}
                        <video
                            ref={videoRef}
                            className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${videoLoaded ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
                            src={item.url}
                            playsInline
                            preload="metadata"
                            muted
                            onLoadedData={() => setVideoLoaded(true)}
                            onError={() => setVideoLoaded(true)}
                        />
                    </>
                )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <h3
                    className="font-medium text-sm md:text-base text-night-sky truncate cursor-pointer hover:text-tangerine transition-colors"
                    onClick={onView}
                >
                    {item.artworkTitle}
                </h3>
                {/* Metadata - Wrap on mobile, horizontal on desktop */}
                <div className="flex flex-wrap items-center gap-x-2 md:gap-x-4 gap-y-1 mt-1 text-xs text-night-sky/50">
                    <span>{formatBytes(item.sizeBytes)}</span>
                    {/* Hide dimensions on mobile to save space */}
                    {item.width && item.height && (
                        <span className="hidden md:inline">{item.width}×{item.height}</span>
                    )}
                    <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(item.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                        {(item.artworkStatus === 'draft' && <Badge variant="destructive">Draft</Badge>)}
                        {(item.artworkStatus === 'published' && <Badge variant="default">Published</Badge>)}
                        {(item.artworkStatus === 'archived' && <Badge variant="outline">Archived</Badge>)}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
                {onStatusChange && availableStatusOptions.length > 0 && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <MoreVertical className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {availableStatusOptions.map((statusOption) => (
                                <DropdownMenuItem
                                    key={statusOption}
                                    onClick={() => onStatusChange?.(item.artworkId, statusOption)}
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
                                        onClick={() => onAddToOverview(item.url)}
                                        className="text-night-sky  focus:text-night-sky"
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
                                        onClick={() => onRemoveFromProject(item.artworkId)}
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
    );
}

