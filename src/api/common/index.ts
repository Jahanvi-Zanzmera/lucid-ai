import { createApi } from './api-factory';
import { ApiResponse } from './types';
import {
    ArtworkDetailsResponse,
    LightBox,
    AddToLightboxRequest,
    RemoveFromLightboxRequest,
    ReportArtworkRequest,
    Report,
    Statistics
} from './types';

const COMMON_BASE_URL = '/common';
const BUYER_BASE_URL = '/buyer';

const commonApiClient = createApi(COMMON_BASE_URL);
const buyerApiClient = createApi(BUYER_BASE_URL);

export const commonApi = {
    // Common Artwork Endpoints
    getArtworkDetails: (artworkId: string, config?: { signal?: AbortSignal }) =>
        commonApiClient.get<ArtworkDetailsResponse>(`/artworks/${artworkId}`, undefined, config),

    // Statistics (role-based response)
    getStatistics: () =>
        commonApiClient.get<ApiResponse<Statistics>>('/statistics'),

    // Lightbox Management (Buyer endpoints accessible to authenticated users)
    listMyLightbox: () =>
        buyerApiClient.get<LightBox>('/lightbox'),

    addToLightbox: (data: AddToLightboxRequest) =>
        buyerApiClient.post<LightBox>('/lightbox/add', data),

    removeFromLightbox: (data: RemoveFromLightboxRequest) =>
        buyerApiClient.post<LightBox | null>('/lightbox/remove', data),

    // Report Management
    reportArtwork: (data: ReportArtworkRequest) =>
        buyerApiClient.post<Report>('/report-artwork', data),
};

// Re-export types
export * from './types';
