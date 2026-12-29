import { ArtworkFilters as BaseArtworkFilters } from '@/api/admin';

// Extend the base ArtworkFilters type to include ignoreArtistId
export interface ExtendedArtworkFilters extends BaseArtworkFilters {
    ignoreArtistId?: string;
}
