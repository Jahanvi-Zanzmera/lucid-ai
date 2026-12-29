"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { License, ArtworkWithLicenses } from "../artwork-details.types";
import { formatDurationYears } from "../artwork-details.utils";

interface LicenseSectionProps {
    artwork: ArtworkWithLicenses;
    isAuthenticated: boolean;
    userRole: string;
    existingLicenseRequest?: { status: string } | null;
    selectedLicenseIds: Set<string>;
    onLicenseSelectionChange: (licenseId: string, checked: boolean) => void;
    artworkCartItems: Array<{ licenseId?: string; thumbnailUrl?: string }>;
    canAddToCart: boolean;
    canRemoveFromCart: boolean;
    selectedNotInCart: string[];
    isAddingToCart: boolean;
    isRemovingFromCart: boolean;
    isCreatingDirectCheckout: boolean;
    requiresLicenseSelection: boolean;
    onAddToCart: () => void;
    onRemoveFromCart: () => void;
    onPurchaseNow: () => void;
    currentAssetIndex?: number; // Currently displayed asset index
}

export function LicenseSection({
    artwork,
    isAuthenticated,
    userRole,
    existingLicenseRequest,
    selectedLicenseIds,
    onLicenseSelectionChange,
    artworkCartItems,
    canAddToCart,
    canRemoveFromCart,
    selectedNotInCart,
    isAddingToCart,
    isRemovingFromCart,
    isCreatingDirectCheckout,
    requiresLicenseSelection,
    onAddToCart,
    onRemoveFromCart,
    onPurchaseNow,
    currentAssetIndex = 0,
}: LicenseSectionProps) {
    const [expandedLicenses, setExpandedLicenses] = useState<Set<string>>(new Set());
    const [licenseInfoDialogOpen, setLicenseInfoDialogOpen] = useState(false);

    const toggleLicenseExpansion = (licenseId: string) => {
        setExpandedLicenses((prev) => {
            const newExpanded = new Set(prev);
            if (newExpanded.has(licenseId)) {
                newExpanded.delete(licenseId);
            } else {
                newExpanded.add(licenseId);
            }
            return newExpanded;
        });
    };

    return (
        <>
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-normal">Choose your license</span>
                    <Image
                        src="/icon/info_circle.svg"
                        alt="info"
                        width={18}
                        height={18}
                        className="cursor-pointer hover:opacity-70 transition-opacity"
                        onClick={() => setLicenseInfoDialogOpen(true)}
                    />
                </div>
                {isAuthenticated && (
                    <div className="mb-4">
                        {existingLicenseRequest ? (
                            <div className="space-y-1">
                                <Link
                                    href={`/${userRole}/license-requests?artworkId=${artwork.id}`}
                                    className="text-sm text-tangerine hover:text-tangerine/80 underline block"
                                >
                                    View your license request status
                                </Link>
                                <p className="text-xs text-muted-foreground">
                                    Status: <span className="capitalize">{existingLicenseRequest.status.replace(/_/g, " ")}</span>
                                </p>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                <Link
                                    href="#"
                                    // href={`/${userRole}/license-requests?artworkId=${artwork.id}`}
                                    className="text-sm text-tangerine hover:text-tangerine/80 underline"
                                >
                                    Need a custom license? Request one here
                                </Link>
                                <Link
                                    href="#"
                                    // href={`/${userRole}/license-requests?artworkId=${artwork.id}`}
                                    className="text-sm text-tangerine hover:text-tangerine/80 underline"
                                >
                                    Assignment Work
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {artwork.licenses && artwork.licenses.length > 0 && (
                    <div className="space-y-2">
                        {[...artwork.licenses]
                            .sort((a, b) => {
                                // Define the desired order
                                const order = ['Personal', 'Editorial', 'Commercial (Non-Exclusive)', 'Commercial'];

                                // Get the index of each license in the desired order
                                const indexA = order.findIndex(name => a.name.includes(name) || name.includes(a.name));
                                const indexB = order.findIndex(name => b.name.includes(name) || name.includes(b.name));

                                // If both found, sort by order
                                if (indexA !== -1 && indexB !== -1) {
                                    return indexA - indexB;
                                }

                                // If only one found, put it first
                                if (indexA !== -1) return -1;
                                if (indexB !== -1) return 1;

                                // If neither found, maintain original order
                                return 0;
                            })
                            .map((license: License) => {
                                const isExpanded = expandedLicenses.has(license.id);
                                const isSelected = selectedLicenseIds.has(license.id);

                                // Get current asset URL for comparison
                                const allAssets = artwork.assets || [];
                                const primaryAssetIndex = artwork.primaryAssetIndex ?? 0;
                                const safeIndex = currentAssetIndex < allAssets.length ? currentAssetIndex : primaryAssetIndex;
                                const currentAsset = allAssets[safeIndex] || allAssets[0];
                                // Use url for comparison (backend stores thumbnailUrl which may be url or thumbnailUrl)
                                const currentAssetUrl = currentAsset?.url || '';

                                // Only show "In Cart" if the license is in cart AND the thumbnail matches current asset
                                // Compare both thumbnailUrl and url from cart item with current asset url
                                const licenseInCart = artworkCartItems.some((item) => {
                                    const sameLicense = item.licenseId === license.id;
                                    if (!sameLicense) return false;

                                    // Cart item thumbnailUrl should match current asset url
                                    // Backend stores either thumbnailUrl or url in thumbnailUrl field
                                    const cartThumbnailUrl = item.thumbnailUrl || '';
                                    return cartThumbnailUrl === currentAssetUrl || cartThumbnailUrl.includes(currentAssetUrl) || currentAssetUrl.includes(cartThumbnailUrl);
                                });

                                return (
                                    <div key={license.id} className="border-b border-gray-200">
                                        <div className="flex items-center gap-3 py-3">
                                            <input
                                                type="checkbox"
                                                id={license.id}
                                                checked={isSelected}
                                                onChange={(e) => onLicenseSelectionChange(license.id, e.target.checked)}
                                                className="h-4 w-4 rounded-[3px] border border-tangerine appearance-none bg-transparent cursor-pointer bg-no-repeat bg-center [background-size:14px_14px] checked:bg-tangerine checked:bg-[url('/icon/check_icon.svg')] flex-shrink-0"
                                            />
                                            <label
                                                htmlFor={license.id}
                                                className="flex-1 text-lg text-night-sky font-normal cursor-pointer"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    onLicenseSelectionChange(license.id, !isSelected);
                                                }}
                                            >
                                                {license.name}
                                            </label>
                                            <span className="font-semibold text-lg text-night-sky">
                                                {license.price && license.price > 0
                                                    ? `${license.currency} ${license.price.toLocaleString()}`
                                                    : "Upon request"
                                                }
                                            </span>
                                            {licenseInCart && (
                                                <span className="ml-2 text-xs font-semibold text-tangerine bg-tangerine/10 px-2 py-0.5 rounded-full">
                                                    In Cart
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    toggleLicenseExpansion(license.id);
                                                }}
                                                className="flex-shrink-0 ml-2 w-[18px] h-[18px] flex items-center justify-center cursor-pointer hover:opacity-70 transition-opacity"
                                                aria-label={isExpanded ? "Collapse license details" : "Expand license details"}
                                            >
                                                {isExpanded ? (
                                                    <Image
                                                        src="/icon/minus_icon_red.svg"
                                                        alt="collapse"
                                                        width={18}
                                                        height={18}
                                                        className="w-[18px] h-[18px]"
                                                    />
                                                ) : (
                                                    <Image
                                                        src="/icon/plus_icon_red.svg"
                                                        alt="expand"
                                                        width={18}
                                                        height={18}
                                                        className="w-[18px] h-[18px]"
                                                    />
                                                )}
                                            </button>
                                        </div>

                                        {isExpanded && (
                                            <div className="pb-3 pt-2 pl-7">
                                                <div className="text-sm space-y-1">
                                                    <div className="text-sm text-gray-600 mb-2">
                                                        {license.isPerpetual ? (
                                                            <>
                                                                <span className="font-medium">License Type: </span>
                                                                Perpetual License
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span className="font-medium">Duration: </span>
                                                                {formatDurationYears(license.durationYears)}
                                                            </>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <span className="font-medium">Usage Rights: </span>
                                                        {license.usageRights.map((right: string) =>
                                                            right.charAt(0).toUpperCase() + right.slice(1).replace('_', ' ')
                                                        ).join(', ')}
                                                    </div>
                                                    <div>
                                                        <span className="font-medium">Restrictions: </span>
                                                        {license.restrictions.map((restriction: string) =>
                                                            restriction.charAt(0).toUpperCase() + restriction.slice(1).replace(/_/g, ' ')
                                                        ).join(', ')}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-4 pt-4">
                {/* Show Add to Cart - disabled if no licenses selected when required */}
                {(canAddToCart || (requiresLicenseSelection && selectedLicenseIds.size === 0)) && (
                    <Button
                        variant="outline"
                        className="w-full py-3 rounded-full font-medium text-xl text-tangerine border-tangerine"
                        disabled={isAddingToCart || (requiresLicenseSelection && selectedNotInCart.length === 0)}
                        onClick={onAddToCart}
                    >
                        {isAddingToCart ? "Adding..." : "Add to Cart"}
                    </Button>
                )}

                {/* Show Remove from Cart when selected licenses are in cart */}
                {canRemoveFromCart && (
                    <Button
                        variant="primary"
                        className="w-full py-3 rounded-full font-medium text-xl text-paper"
                        disabled={isRemovingFromCart}
                        onClick={onRemoveFromCart}
                    >
                        {isRemovingFromCart ? "Removing..." : "Remove from Cart"}
                    </Button>
                )}

                <Button
                    variant="tangerine"
                    className="w-full py-7 rounded-full font-medium text-xl"
                    disabled={
                        requiresLicenseSelection
                            ? selectedLicenseIds.size === 0
                            : false
                    }
                    onClick={onPurchaseNow}
                >
                    {isCreatingDirectCheckout
                        ? "Processing..."
                        : requiresLicenseSelection && selectedLicenseIds.size === 0
                            ? "Select a License"
                            : "Purchase Now"
                    }
                </Button>
            </div>

            {/* License Info Dialog */}
            <Dialog open={licenseInfoDialogOpen} onOpenChange={setLicenseInfoDialogOpen}>
                <DialogContent className="sm:max-w-[750px] max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Understanding Licenses</DialogTitle>
                        <DialogDescription>
                            Learn how licenses work when purchasing artwork
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-1.5">What is a license?</h4>
                            <p className="text-sm text-night-sky/70 leading-snug">
                                A license defines how you can legally use the artwork you purchase. Each license type specifies what you&apos;re allowed to do with the artwork, any restrictions, and the price.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-1.5">How to choose a license</h4>
                            <p className="text-sm text-night-sky/70 leading-snug mb-1.5">
                                Select one or more license types that match your intended use. Each license includes:
                            </p>
                            <ul className="text-sm text-night-sky/70 leading-tight space-y-0.5 list-disc list-inside ml-2">
                                <li>Usage rights - what you can do</li>
                                <li>Restrictions - usage limitations</li>
                                <li>Validity period - how long it&apos;s valid</li>
                                <li>Pricing - the cost per license</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-1.5">Viewing license details</h4>
                            <p className="text-sm text-night-sky/70 leading-snug">
                                Click the expand icon next to any license to see detailed information about usage rights, restrictions, and terms. You can select multiple licenses if needed.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-night-sky mb-1.5">Need a custom license?</h4>
                            <p className="text-sm text-night-sky/70 leading-snug">
                                If you need a license configuration that isn&apos;t available, you can request a custom license. The artist will review your request and create a license tailored to your needs.
                            </p>
                        </div>
                    </div>
                    <div className="pt-3 mt-3 border-t border-night-sky/10">
                        <p className="text-xs text-night-sky/60 leading-snug">
                            <strong>Tip:</strong> You can add multiple licenses to your cart and purchase them together. Make sure to review all license details before completing your purchase.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

