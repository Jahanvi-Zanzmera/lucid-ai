import { useState, useEffect, useRef } from 'react';
import { commonApi, ArtworkDetailsResponse } from '@/api/common';

export function useArtworkDetails(artworkId: string | undefined) {
    const [artworkDetails, setArtworkDetails] = useState<ArtworkDetailsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Track the current artworkId and fetch status to prevent duplicate calls
    const currentArtworkIdRef = useRef<string | undefined>(undefined);
    const isFetchingRef = useRef(false);
    const hasDataRef = useRef(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        // Don't fetch if no artworkId is provided
        if (!artworkId) {
            setLoading(false);
            setArtworkDetails(null);
            setError(null);
            currentArtworkIdRef.current = undefined;
            isFetchingRef.current = false;
            hasDataRef.current = false;
            return;
        }

        // If we already have data for this artworkId and we're not currently fetching, don't refetch
        if (currentArtworkIdRef.current === artworkId && hasDataRef.current && !isFetchingRef.current) {
            return;
        }

        // If artworkId changed, reset state
        if (currentArtworkIdRef.current !== artworkId) {
            setLoading(true);
            setError(null);
            setArtworkDetails(null);
            currentArtworkIdRef.current = artworkId;
            isFetchingRef.current = false;
            hasDataRef.current = false;
        }

        // Prevent duplicate concurrent fetches for the same artworkId
        if (isFetchingRef.current && currentArtworkIdRef.current === artworkId) {
            return;
        }

        // Abort any ongoing fetch
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        // Clear any previous error and ensure loading state when starting a new fetch
        setError(null);
        setLoading(true);

        // Mark as fetching
        isFetchingRef.current = true;
        currentArtworkIdRef.current = artworkId;

        const fetchArtworkDetails = async () => {
            // Create new abort controller for this fetch
            abortControllerRef.current = new AbortController();
            const currentAbortController = abortControllerRef.current;
            const expectedArtworkId = artworkId;

            try {
                const response = await commonApi.getArtworkDetails(expectedArtworkId, {
                    signal: currentAbortController.signal
                });

                // Check if this fetch was aborted or if artworkId changed
                if (
                    currentAbortController.signal.aborted ||
                    currentArtworkIdRef.current !== expectedArtworkId
                ) {
                    return;
                }

                if (response?.success && response.data) {
                    setArtworkDetails(response.data as ArtworkDetailsResponse);
                    setError(null);
                    hasDataRef.current = true;
                } else {
                    setError('Failed to load artwork details');
                    setArtworkDetails(null);
                    hasDataRef.current = false;
                }
            } catch (err) {
                // Ignore abort errors - these are expected when requests are cancelled
                const error = err as Error & { code?: string; name?: string };
                if (error.name === 'AbortError' || error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
                    return;
                }

                // Only set error if this is still the current artworkId and wasn't aborted
                if (
                    currentArtworkIdRef.current === expectedArtworkId &&
                    !currentAbortController.signal.aborted
                ) {
                    const errorMessage = err instanceof Error ? err.message : 'Failed to load artwork details';
                    setError(errorMessage);
                    console.error('Error fetching artwork details:', err);
                }
            } finally {
                // Only update loading state if this is still the current artworkId
                if (currentArtworkIdRef.current === expectedArtworkId) {
                    setLoading(false);
                    isFetchingRef.current = false;
                }
            }
        };

        fetchArtworkDetails();

        // Cleanup function
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            // Only reset fetching flag if artworkId hasn't changed
            if (currentArtworkIdRef.current === artworkId) {
                isFetchingRef.current = false;
            }
        };
    }, [artworkId]);

    return {
        artwork: artworkDetails?.artwork || null,
        similarArtworks: artworkDetails?.similarArtworks || [],
        artistArtworks: artworkDetails?.artistArtworks || [],
        loading,
        error
    };
}