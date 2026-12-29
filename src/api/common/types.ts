import { Artwork } from "../admin/types";

export type ApiResponse<T> = {
    success: boolean;
    message: string;
    data: T;
};


export interface ArtworkDetailsResponse {
    artwork: Artwork;
    similarArtworks: Artwork[];
    artistArtworks: Artwork[];
}


// Lightbox Types
export interface LightBox {
    id: string;
    buyerId: string;
    artworks: string[]; // Array of artwork IDs
    createdAt: string;
    updatedAt: string;
}

export interface AddToLightboxRequest {
    artworkId: string;
}

export interface RemoveFromLightboxRequest {
    artworkId: string;
}

export interface ReportArtworkRequest {
    artworkId: string;
    reason: 'inappropriate' | 'copyright' | 'spam' | 'violence' | 'nudity' | 'hate_speech' | 'other';
    description?: string;
}

export interface Report {
    id: string;
    artworkId: string;
    reporterId: string;
    reason: string;
    description?: string;
    status: 'pending' | 'resolved' | 'dismissed';
    createdAt: string;
    updatedAt: string;
}

// Statistics Types
export interface AdminStatistics {
    users: {
        total: number;
        artists: number;
        buyers: number;
        active: number;
    };
    artworks: {
        total: number;
        published: number;
    };
    projects: {
        total: number;
    };
    reports: {
        total: number;
        pending: number;
    };
    payments: {
        totalRevenue: number;
    };
    artistApplications: {
        submitted: number;
        underReview: number;
    };
}

export interface ArtistStatistics {
    artworks: {
        total: number;
        published: number;
    };
    projects: {
        total: number;
    };
    sales: {
        total: number;
        active: number;
    };
    revenue: {
        total: number;
    };
    engagement: {
        totalViews: number;
        totalFavorites: number;
    };
}

export interface BuyerStatistics {
    purchases: {
        total: number;
        active: number;
    };
    favorites: {
        total: number;
    };
}

export type Statistics = AdminStatistics | ArtistStatistics | BuyerStatistics;



