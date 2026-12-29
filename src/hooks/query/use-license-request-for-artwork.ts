import { useQuery } from "@tanstack/react-query";
import { buyerLicenseRequestsApi } from "@/api/buyer";
import { artistApi } from "@/api/artist";
import { useAuth } from "@/store/providers/auth-provider";

export function useLicenseRequestForArtwork(artworkId: string | undefined) {
    const { currentUser, isAuthenticated } = useAuth();
    const userRole = currentUser?.role;

    return useQuery({
        queryKey: ["license-request-for-artwork", artworkId, userRole],
        queryFn: async () => {
            if (!artworkId || !isAuthenticated || !userRole) {
                return null;
            }

            try {
                const response = userRole === "artist"
                    ? await artistApi.listLicenseCustomizationRequests({ artworkId, limit: 1 })
                    : await buyerLicenseRequestsApi.list({ artworkId, limit: 1 });

                if (response.success && response.data?.items && response.data.items.length > 0) {
                    return response.data.items[0]; // Return the first (most recent) request
                }
                return null;
            } catch (error) {
                console.error("Error fetching license request:", error);
                return null;
            }
        },
        enabled: Boolean(artworkId && isAuthenticated && userRole),
        staleTime: 30000, // Cache for 30 seconds
    });
}

