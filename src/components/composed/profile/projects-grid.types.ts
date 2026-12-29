/* eslint-disable @typescript-eslint/no-explicit-any */
import { Artwork } from "@/api/artist/type";

export type MediaType = "image" | "video" | "gif" | null;

export type Project = {
    id: string;
    title: string;
    subtitle?: string;
    cover: string;
    isProject?: boolean;
    artworkCount?: number;
};

export type GridItem = Project & {
    mediaType?: MediaType;
    source?: string;
    assetCount?: number; // Number of assets in the artwork
    artistName?: string; // Artist username for display
    status?: string; // Status: 'draft', 'published', 'archived', etc.
};

export type ProjectsGridProps = {
    projects?: Project[];
    artistId?: string;
};

export const DEFAULT_PROJECTS = [
    { id: "default-landscape", title: "LANDSCAPE" },
    { id: "default-photo-realistic", title: "PHOTO REALISTIC" },
    { id: "default-studio", title: "STUDIO" },
    { id: "default-backdrops", title: "BACKDROPS" },
    { id: "default-motion", title: "MOTION" },
    { id: "default-still-life", title: "STILL LIFE" },
];

export const CATEGORY_TABS = [...DEFAULT_PROJECTS];

export type GridFilterParams = {
    allAssets: any[];
    selectedProject: string | null;
    selectedCategory: string | null;
    mediaTypeFilter: MediaType;
    projectIds: Set<string>;
    isOwnProfile?: boolean;
};

// Re-export Artwork for convenience in helpers
export type { Artwork };

