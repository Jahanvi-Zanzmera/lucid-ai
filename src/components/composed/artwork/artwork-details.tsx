/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useArtworkDetails } from "@/hooks/query/use-artwork-details";
import { useLicenseRequestForArtwork } from "@/hooks/query/use-license-request-for-artwork";
import Loader from "@/components/ui/loader";
import DashboardShell from "@/components/layout/dashboard-shell";
import SearchBar from "@/components/navigation/search/search-bar";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { getOrderHistoryPath } from "@/modules/checkout/utils/order-helpers";
import { useAuth } from "@/store/providers/auth-provider";
import { ArtworkWithLicenses } from "./artwork-details.types";
import ReportArtworkDialog from "./report-artwork-dialog";
import { isVideoAsset } from "./artwork-details.utils";
import { useArtworkCartOperations } from "./artwork-details.hooks";
import { AssetDisplay } from "./components/asset-display";
import { LicenseSection } from "./components/license-section";
import { ArtworkMetadata } from "./components/artwork-metadata";
import { RelatedArtworks } from "./components/related-artworks";
import { ArtistArtworks } from "./components/artist-artworks";
import { ArtworkInfo } from "./components/artwork-info";

interface ArtworkDetailsProps {
    artworkId: string;
}

export default function ArtworkDetails({ artworkId }: ArtworkDetailsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { currentUser, isAuthenticated } = useAuth();
    const { artwork: artworkData, artistArtworks, similarArtworks, loading, error } = useArtworkDetails(artworkId);
    const artwork = artworkData as unknown as ArtworkWithLicenses;
    const { data: existingLicenseRequest } = useLicenseRequestForArtwork(artwork?.id);

    const [selectedLicenseIds, setSelectedLicenseIds] = useState<Set<string>>(new Set());
    const [currentAssetIndex, setCurrentAssetIndex] = useState(0);
    const [isSwitchingAsset, setIsSwitchingAsset] = useState(false);
    const [artistAvatarError, setArtistAvatarError] = useState(false);

    // State for already purchased dialog
    const [showAlreadyPurchasedDialog, setShowAlreadyPurchasedDialog] = useState(false);

    // Initialize currentAssetIndex when artwork changes
    useEffect(() => {
        if (artwork?.id) {
            const primaryIndex = artwork.primaryAssetIndex ?? 0;
            setCurrentAssetIndex(primaryIndex);
        }
    }, [artwork?.id]);

    // Reset avatar error when artwork changes
    useEffect(() => {
        setArtistAvatarError(false);
    }, [artwork?.id, artwork?.artist?.id]);

    // Prevent horizontal scrolling on mount
    useEffect(() => {
        document.documentElement.style.overflowX = 'hidden';
        document.body.style.overflowX = 'hidden';
        return () => {
            document.documentElement.style.overflowX = '';
            document.body.style.overflowX = '';
        };
    }, []);

    // Determine user role and which layout to use
    const userRole = useMemo(() => {
        if (typeof window !== "undefined") {
            const storedRole = localStorage.getItem("userRole");
            if (storedRole === "admin" || storedRole === "artist" || storedRole === "buyer") {
                return storedRole;
            }
        }
        // Check pathname to determine role
        if (pathname?.includes("/artist/")) {
            return "artist";
        }
        if (pathname?.includes("/admin/")) {
            return "admin";
        }
        return currentUser?.role || "buyer";
    }, [pathname, currentUser?.role]);

    const dashboardPath = userRole === "artist" ? "/artist/dashboard" : "/buyer/dashboard";

    // Handle search - navigate to dashboard with query parameter
    const handleSearch = useCallback((query: string) => {
        const params = new URLSearchParams();
        if (query.trim()) {
            params.set("q", query.trim());
        }
        router.push(`${dashboardPath}${params.toString() ? `?${params.toString()}` : ""}`);
    }, [router, dashboardPath]);

    const handleAlreadyPurchased = useCallback(() => {
        setShowAlreadyPurchasedDialog(true);
    }, []);

    // Cart operations hook
    const requiresLicenseSelection = Boolean(artwork?.licenses && artwork.licenses.length > 0);
    const {
        handleAddToCart,
        handleRemoveFromCart,
        handlePurchaseNow,
        isAddingToCart,
        isRemovingFromCart,
        isCreatingDirectCheckout,
        artworkCartItems,
        selectedNotInCart,
        canAddToCart,
        canRemoveFromCart,
    } = useArtworkCartOperations({
        artwork,
        selectedLicenseIds,
        requiresLicenseSelection,
        isAuthenticated,
        currentAssetIndex,
        onAlreadyPurchased: handleAlreadyPurchased,
    });

    // Handle license selection change
    const handleLicenseSelectionChange = useCallback((licenseId: string, checked: boolean) => {
        setSelectedLicenseIds((prev) => {
            if (checked) {
                // Radio behavior: Clear previous selections and select the new one
                const newSelected = new Set<string>();
                newSelected.add(licenseId);
                return newSelected;
            } else {
                const newSelected = new Set(prev);
                newSelected.delete(licenseId);
                return newSelected;
            }
        });
    }, []);

    // Handle remove from cart - also clear selections
    const handleRemoveFromCartWithCleanup = useCallback(async () => {
        const removedItems = await handleRemoveFromCart();
        if (removedItems && removedItems.length > 0 && requiresLicenseSelection) {
            const removedLicenseIds = new Set(removedItems.map((item) => item.licenseId).filter(Boolean));
            setSelectedLicenseIds((prev) => {
                const newSelected = new Set(prev);
                removedLicenseIds.forEach((id) => {
                    if (id) newSelected.delete(id);
                });
                return newSelected;
            });
        }
    }, [handleRemoveFromCart, requiresLicenseSelection]);

    // Handle asset click from Related Images
    const handleAssetClick = useCallback(async (assetIndex: number) => {
        if (assetIndex === currentAssetIndex) return; // Already displaying this asset

        setIsSwitchingAsset(true);
        // Small delay to show loader
        await new Promise(resolve => setTimeout(resolve, 300));
        setCurrentAssetIndex(assetIndex);
        setIsSwitchingAsset(false);

        // Scroll to top of the page to show the main display
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentAssetIndex]);

    const isLoading = loading || (!artwork && !error);

    const renderContent = () => {
        if (loading) {
            return (
                <div className="flex justify-center items-center w-full" style={{ minHeight: 'calc(100vh - 100px)' }}>
                    <Loader />
                </div>
            );
        }

        // Only show error if we're not loading, there's an error, and no artwork data
        if (error && !artwork) {
            return (
                <div className="flex justify-center items-center w-full text-night-sky" style={{ minHeight: 'calc(100vh - 100px)' }}>
                    <p>Failed to load artwork details. Please try again later.</p>
                </div>
            );
        }

        // If no artwork but no error, still show loading (data might be coming)
        if (!artwork && !error) {
            return (
                <div className="flex justify-center items-center w-full" style={{ minHeight: 'calc(100vh - 100px)' }}>
                    <Loader />
                </div>
            );
        }

        // Get current asset for main display based on currentAssetIndex
        const allAssets = artwork.assets || [];
        const primaryAssetIndex = artwork.primaryAssetIndex ?? 0;
        const safeIndex = currentAssetIndex < allAssets.length ? currentAssetIndex : primaryAssetIndex;
        const currentAsset = allAssets[safeIndex] || allAssets[0];

        // Get assets from current artwork for Related Images section
        // Initially show only remaining assets (indices 1+)
        // If user has selected a non-primary asset, also include primary asset
        // Hide the currently selected asset from Related Images
        const assetsToShow = currentAssetIndex === primaryAssetIndex
            ? allAssets.slice(1) // Only remaining assets when primary is selected
            : [allAssets[0], ...allAssets.slice(1)]; // Include primary + remaining when non-primary is selected

        // Filter out the currently selected asset
        const filteredAssets = assetsToShow.filter((asset) => {
            const actualIndex = allAssets.indexOf(asset);
            return actualIndex !== currentAssetIndex;
        });

        const currentArtworkAssets = filteredAssets.map((asset) => {
            // Find the original index in allAssets
            const actualIndex = allAssets.indexOf(asset);
            const imageUrl = asset?.url || ""; // Use original URL, not watermarked
            return {
                id: `${artwork.id}-asset-${actualIndex + 1}`, // Unique ID for assets
                title: `${artwork.title} - Image ${actualIndex + 1}`,
                imageUrl: imageUrl,
                isVideo: isVideoAsset(asset),
                isCurrentArtworkAsset: true, // Flag to identify these are from current artwork
                assetIndex: actualIndex // Store the actual asset index for clicking
            };
        }).filter(item => item.imageUrl && item.imageUrl.trim() !== "");

        // Get similar artworks for related images section - use non-watermarked URLs
        const similarImages = similarArtworks?.map(artwork => {
            const asset = artwork.assets?.[artwork.primaryAssetIndex ?? 0];
            const imageUrl = asset?.url || "";
            return {
                id: artwork.id,
                title: artwork.title,
                imageUrl: imageUrl,
                isVideo: isVideoAsset(asset || {}),
                isCurrentArtworkAsset: false
            };
        }).filter(item => item.imageUrl && item.imageUrl.trim() !== "") || [];

        // Combine current artwork assets with similar artworks (current artwork assets first, then similar artworks)
        const allRelatedImages = [...currentArtworkAssets, ...similarImages];

        return (
            <div className="bg-paper w-full max-w-full" style={{ overflowX: 'hidden' }}>
                <div className="px-4 sm:px-6 md:px-12 pt-4 sm:pt-6 pb-2 flex items-center justify-end w-full max-w-full overflow-x-hidden">
                    <div className="flex items-center gap-2 sm:gap-4">
                        <ReportArtworkDialog
                            artworkId={artwork.id}
                            artworkTitle={artwork.title}
                        />
                        <Link
                            href={`${dashboardPath}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}
                            className="text-xs sm:text-sm text-black-500 underline"
                        >
                            Back to search results
                        </Link>
                    </div>
                </div>

                <div className="px-4 sm:px-6 md:px-12 py-4 pb-12 sm:pb-20 w-full max-w-full overflow-x-hidden">
                    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 w-full">
                        <div className="w-full lg:w-[55%]">
                            <div className="px-0 sm:px-4">
                                <h1 className="text-xl sm:text-2xl font-medium mb-3">{artwork.title}</h1>

                                {/* Main Image/Video Display */}
                                <AssetDisplay
                                    artwork={artwork}
                                    currentAssetIndex={currentAssetIndex}
                                    isSwitchingAsset={isSwitchingAsset}
                                />

                                {/* Artwork Info */}
                                <ArtworkInfo
                                    artwork={artwork}
                                    artistAvatarError={artistAvatarError}
                                    onArtistAvatarError={() => setArtistAvatarError(true)}
                                />
                            </div>
                        </div>

                        <div className="w-full lg:w-[40%]">
                            {/* License Section */}
                            <LicenseSection
                                artwork={artwork}
                                isAuthenticated={isAuthenticated}
                                userRole={userRole}
                                existingLicenseRequest={existingLicenseRequest}
                                selectedLicenseIds={selectedLicenseIds}
                                onLicenseSelectionChange={handleLicenseSelectionChange}
                                artworkCartItems={artworkCartItems}
                                canAddToCart={canAddToCart}
                                canRemoveFromCart={canRemoveFromCart}
                                selectedNotInCart={selectedNotInCart}
                                isAddingToCart={isAddingToCart}
                                isRemovingFromCart={isRemovingFromCart}
                                isCreatingDirectCheckout={isCreatingDirectCheckout}
                                requiresLicenseSelection={requiresLicenseSelection}
                                onAddToCart={handleAddToCart}
                                onRemoveFromCart={handleRemoveFromCartWithCleanup}
                                onPurchaseNow={handlePurchaseNow}
                                currentAssetIndex={currentAssetIndex}
                            />

                            {/* Artwork Metadata */}
                            <ArtworkMetadata
                                artwork={artwork}
                                currentAsset={currentAsset}
                            />
                        </div>
                    </div>
                </div>

                {/* Related Images */}
                <RelatedArtworks
                    similarImages={allRelatedImages}
                    userRole={userRole}
                    onAssetClick={handleAssetClick}
                />

                {/* Also by this artist */}
                {artwork.artist && artistArtworks && artistArtworks.length > 0 && (
                    <ArtistArtworks
                        artistArtworks={artistArtworks as unknown as ArtworkWithLicenses[]}
                        userRole={userRole}
                    />
                )}

                {/* Categories */}
                <div className="px-4 sm:px-6 md:px-12 py-4 sm:py-6 w-full max-w-full overflow-x-hidden">
                    <h3 className="text-sm font-medium mb-2">Categories:</h3>
                    <div className="flex flex-wrap gap-2">
                        {artwork.categories && artwork.categories.length > 0 ? (
                            artwork.categories.map((category, index) => (
                                <Link
                                    key={index}
                                    href={`/${userRole}/dashboard?q=${category}`}
                                    className="text-xs sm:text-sm text-gray-600 hover:underline"
                                >
                                    {category}{artwork.categories && index < artwork.categories.length - 1 ? ', ' : ''}
                                </Link>
                            ))
                        ) : (
                            <span className="text-xs sm:text-sm text-gray-600">No categories</span>
                        )}
                    </div>
                </div>

                {/* Keywords */}
                <div className="px-4 sm:px-6 md:px-12 pt-4 sm:pt-6 w-full max-w-full overflow-x-hidden pb-16 sm:pb-24">
                    <h3 className="text-sm font-medium mb-2">Keywords:</h3>
                    <div className="flex flex-wrap gap-2 text-xs sm:text-sm text-gray-600">
                        {artwork.description ? artwork.description : <span className="text-xs sm:text-sm text-gray-600">No Keywords</span>}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <DashboardShell
                sidebar={null}
                topBar={
                    <div className="flex items-center gap-2">
                        <SearchBar onSearch={handleSearch} />
                    </div>
                }
                wrapperClassName={`bg-paper overflow-x-hidden ${isLoading ? '' : 'min-h-screen'}`}
                contentRowClassName="flex overflow-x-hidden"
                contentBgClassName="bg-paper overflow-x-hidden"
            >
                <div className="w-full max-w-full overflow-x-hidden" style={{ boxSizing: 'border-box' }}>
                    {renderContent()}
                </div>
            </DashboardShell>
            <ConfirmDialog
                open={showAlreadyPurchasedDialog}
                onOpenChange={setShowAlreadyPurchasedDialog}
                title="Already Purchased"
                description="You have already purchased this license for this artwork. Would you like to view it in your order history?"
                confirmLabel="View Order History"
                cancelLabel="Close"
                onConfirm={() => {
                    const historyPath = getOrderHistoryPath(userRole);
                    router.push(historyPath);
                    setShowAlreadyPurchasedDialog(false);
                }}
            />
        </>
    );
}
