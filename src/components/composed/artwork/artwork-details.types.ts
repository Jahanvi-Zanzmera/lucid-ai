/* eslint-disable @typescript-eslint/no-explicit-any */

export interface License {
    id: string;
    name: string;
    licenseType: string;
    currency: string;
    price: number;
    isPerpetual: boolean;
    durationYears?: number; // Duration in years (expiration calculated at purchase time)
    maxCopies: number;
    usageRights: string[];
    restrictions: string[];
}

export interface ArtworkAsset {
    type?: 'image' | 'video' | string;
    key: string;
    url?: string;
    watermarkedUrl?: string;
    width?: number;
    height?: number;
    technicalMetadata?: {
        width?: number;
        height?: number;
        dpi?: number;
        ppi?: number;
        colorSpace?: string;
        colorDepth?: number;
        hasAlpha?: boolean;
        format?: string;
        compression?: string;
    };
    metadata?: Record<string, unknown>;
}

export interface ArtworkArtist {
    id: string;
    username: string;
    bio?: string;
    avatarUrl?: string;
    avtarUrl?: string;
    location?: string;
    isVerified: boolean;
}

export interface ArtworkWithLicenses extends Omit<Record<string, unknown>, 'licenses'> {
    id: string;
    title: string;
    description: string;
    artist?: ArtworkArtist;
    assets: ArtworkAsset[];
    primaryAssetIndex: number;
    categories?: string[];
    tags?: string[];
    licenses?: License[];
    style?: string[];
    mood?: string[];
    toolsUsed?: any;
    fileSize?: string;
    status: string;
    viewsCount: number;
    savesCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface ArtworkDetailsProps {
    artworkId: string;
}

export interface HorizontalSliderProps {
    children: React.ReactNode;
    className?: string;
}

export interface RelatedImage {
    id: string;
    title: string;
    imageUrl: string;
    isVideo: boolean;
    isCurrentArtworkAsset?: boolean; // Flag to identify if this is from the current artwork
    assetIndex?: number; // Asset index for current artwork assets (for clicking)
}

