import { createApi } from '../common/api-factory';
import type { PaginatedResponse, Artwork, ArtworkFilters, User, PaginationParams } from '../admin/types';

const PUBLIC_BASE_URL = '/public';

const api = createApi(PUBLIC_BASE_URL);

export type PublicArtworkFilters = Omit<ArtworkFilters, 'status'> & {
    ignoreArtistId?: string;
};

export type PublicArtistFilters = PaginationParams & {
    q?: string;
    popular?: boolean;
    location?: string;
};

export const publicArtApi = {
    listArtworks: (filters: PublicArtworkFilters) =>
        api.get<PaginatedResponse<Artwork>>('/artworks', filters),
    listArtists: (filters: PublicArtistFilters) =>
        api.get<PaginatedResponse<User>>('/artists', filters),
};

export type { Artwork };


