/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { useAddCartItem, useCartQuery, useRemoveCartItem } from "@/hooks/query/use-cart";
import { useCreateDirectCheckoutIntent } from "@/hooks/query/use-direct-checkout";
import { ArtworkWithLicenses, License } from "./artwork-details.types";

interface UseArtworkCartOperationsProps {
    artwork: ArtworkWithLicenses | undefined;
    selectedLicenseIds: Set<string>;
    requiresLicenseSelection: boolean;
    isAuthenticated: boolean;
    currentAssetIndex?: number; // Index of currently displayed asset
    onAlreadyPurchased?: () => void;
}

export function useArtworkCartOperations({
    artwork,
    selectedLicenseIds,
    requiresLicenseSelection,
    isAuthenticated,
    currentAssetIndex = 0,
    onAlreadyPurchased,
}: UseArtworkCartOperationsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { mutateAsync: addCartItem, isPending: isAddingToCart } = useAddCartItem();
    const { mutateAsync: removeCartItem, isPending: isRemovingFromCart } = useRemoveCartItem();
    const { data: cart } = useCartQuery(Boolean(isAuthenticated));
    const { mutateAsync: createDirectCheckout, isPending: isCreatingDirectCheckout } = useCreateDirectCheckoutIntent();

    const promptSignInForCart = useCallback(() => {
        if (!artwork?.id) return;
        const next = pathname || `/buyer/artwork/${artwork.id}`;
        toast("Sign in required", {
            description: "Please sign in to save items to your art cart.",
            action: {
                label: "Sign in",
                onClick: () => router.push(`/signin?next=${encodeURIComponent(next)}`),
            },
        });
    }, [artwork?.id, pathname, router]);

    const handleAddToCart = useCallback(async () => {
        if (!artwork?.id) return;

        // Get licenses already in cart for this artwork
        const currentLicensesInCart = new Set(
            (cart?.items?.filter((item) =>
                item.artworkId === artwork.id &&
                (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0)
            ) ?? [])
                .map((item) => item.licenseId)
                .filter(Boolean)
        );

        // Only add licenses not already in cart
        const licensesToAdd = requiresLicenseSelection
            ? Array.from(selectedLicenseIds).filter((id) => !currentLicensesInCart.has(id))
            : [undefined];

        // Validation: Check if we are trying to add a different license while one is already in the cart
        if (currentLicensesInCart.size > 0 && licensesToAdd.length > 0 && requiresLicenseSelection) {
            toast.error("Cart Conflict", {
                description: "You already have a license for this artwork in your cart. Please remove it before adding a different one."
            });
            return;
        }

        // Check for duplicate asset if no license selection (multi-asset artwork)
        if (!requiresLicenseSelection) {
            const isAssetInCart = cart?.items?.some(item =>
                item.artworkId === artwork.id &&
                (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0)
            );

            if (isAssetInCart) {
                toast.error("Already in cart", {
                    description: "This specific asset is already in your cart.",
                });
                return;
            }
        }

        if (requiresLicenseSelection && licensesToAdd.length === 0) {
            toast.error("Already in cart", {
                description: "The selected licenses are already in your cart.",
            });
            return;
        }

        if (!isAuthenticated) {
            promptSignInForCart();
            return;
        }

        try {
            for (const licenseId of licensesToAdd) {
                await addCartItem({
                    artworkId: artwork.id,
                    ...(licenseId ? { licenseId } : {}),
                    ...(currentAssetIndex !== undefined ? { selectedAssetIndex: currentAssetIndex } : {}),
                });
            }
            toast.success("Added to cart", {
                description: licensesToAdd.length > 1
                    ? `${licensesToAdd.length} licenses were added to your art cart.`
                    : "This license was added to your art cart.",
            });
        } catch (error: any) {
            // Check for specific ALREADY_PURCHASED code from backend
            if (error.message && (error.message.includes('ALREADY_PURCHASED') || error.response?.data?.code === 'ALREADY_PURCHASED')) {
                if (onAlreadyPurchased) {
                    onAlreadyPurchased();
                } else {
                    toast.info("Action Not Allowed", {
                        description: "You have already purchased a license for this artwork.",
                    });
                }
                return;
            }
            // Also check data payload if available (axios usage)
            const backendError = error.response?.data;
            if (backendError && backendError.code === 'ALREADY_PURCHASED') {
                if (onAlreadyPurchased) {
                    onAlreadyPurchased();
                } else {
                    toast.info("Action Not Allowed", {
                        description: backendError.message || "You have already purchased a license for this artwork.",
                    });
                }
                return;
            }


            const message = error instanceof Error ? error.message : "Unable to add this item to your cart.";
            toast.error("License Already Purchased", {
                description: message,
            });
        }
    }, [artwork?.id, cart, requiresLicenseSelection, selectedLicenseIds, isAuthenticated, promptSignInForCart, addCartItem, currentAssetIndex, onAlreadyPurchased]);

    const handleRemoveFromCart = useCallback(async () => {
        if (!artwork?.id || !isAuthenticated) return;

        // Get current cart items for this artwork
        const currentCartItems = cart?.items?.filter((item) =>
            item.artworkId === artwork.id &&
            (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0)
        ) ?? [];

        // Only remove selected licenses that are in cart
        const itemsToRemove = requiresLicenseSelection
            ? currentCartItems.filter((item) => item.licenseId && selectedLicenseIds.has(item.licenseId))
            : currentCartItems.filter((item) => (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0));

        if (itemsToRemove.length === 0) {
            toast.error("No Items Selected", {
                description: "The selected licenses are not in your cart.",
            });
            return;
        }

        try {
            for (const item of itemsToRemove) {
                await removeCartItem(item.id);
            }

            toast.success("Removed from Cart", {
                description: itemsToRemove.length > 1
                    ? `${itemsToRemove.length} licenses were removed from your cart.`
                    : "This license was removed from your cart.",
            });

            return itemsToRemove;
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unable to remove this item from your cart.";
            toast.error("Cart Removal Failed", {
                description: message,
            });
            return [];
        }
    }, [artwork?.id, isAuthenticated, cart, requiresLicenseSelection, selectedLicenseIds, removeCartItem, currentAssetIndex]);

    const handlePurchaseNow = useCallback(async () => {
        if (!artwork?.id) return;

        if (!isAuthenticated) {
            promptSignInForCart();
            return;
        }

        if (requiresLicenseSelection && selectedLicenseIds.size === 0) {
            toast.error("No License Selected", {
                description: "You must select at least one license to purchase.",
            });
            return;
        }

        // Validate that selected licenses have valid prices
        if (requiresLicenseSelection && artwork.licenses) {
            const selectedLicenses = artwork.licenses.filter((license: License) =>
                selectedLicenseIds.has(license.id)
            );

            const invalidLicenses = selectedLicenses.filter((license: License) =>
                !license.price || license.price <= 0
            );

            if (invalidLicenses.length > 0) {
                toast.error("Invalid License Price", {
                    description: "One or more selected licenses have no price set. Please select licenses with valid prices or contact the artist.",
                });
                return;
            }
        }

        try {
            const licenseIds = requiresLicenseSelection
                ? Array.from(selectedLicenseIds)
                : undefined;

            await createDirectCheckout({
                artworkId: artwork.id,
                licenseIds: licenseIds,
                selectedAssetIndex: currentAssetIndex,
            });
        } catch (error: any) {
            // Check for specific ALREADY_PURCHASED code from backend
            if (error.message && (error.message.includes('ALREADY_PURCHASED') || error.response?.data?.code === 'ALREADY_PURCHASED')) {
                if (onAlreadyPurchased) {
                    onAlreadyPurchased();
                } else {
                    toast.info("Action Not Allowed", {
                        description: "You have already purchased a license for this artwork.",
                    });
                }
                return;
            }
            // Also check data payload if available (axios usage)
            const backendError = error.response?.data;
            if (backendError && backendError.code === 'ALREADY_PURCHASED') {
                if (onAlreadyPurchased) {
                    onAlreadyPurchased();
                } else {
                    toast.info("Action Not Allowed", {
                        description: backendError.message || "You have already purchased a license for this artwork.",
                    });
                }
                return;
            }

            const message = error instanceof Error ? error.message : "Unable to proceed to checkout.";
            toast.error("License Already Purchased", {
                description: message,
            });
        }
    }, [artwork, requiresLicenseSelection, selectedLicenseIds, isAuthenticated, promptSignInForCart, createDirectCheckout, currentAssetIndex, onAlreadyPurchased]);

    const artworkCartItems = cart?.items?.filter((item) =>
        item.artworkId === artwork?.id &&
        (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0)
    ) ?? [];
    const licensesInCart = new Set(artworkCartItems.map((item) => item.licenseId).filter(Boolean));
    const selectedNotInCart = Array.from(selectedLicenseIds).filter((id) => !licensesInCart.has(id));
    const selectedInCart = Array.from(selectedLicenseIds).filter((id) => licensesInCart.has(id));
    const canAddToCart = requiresLicenseSelection
        ? selectedNotInCart.length > 0
        : !artworkCartItems.some(item => (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0));
    const canRemoveFromCart = requiresLicenseSelection
        ? selectedInCart.length > 0
        : artworkCartItems.some(item => (item.selectedAssetIndex ?? 0) === (currentAssetIndex ?? 0));

    return {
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
    };
}

