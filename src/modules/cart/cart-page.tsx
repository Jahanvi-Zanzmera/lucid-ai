/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import { useCartQuery, useUpdateCartItem, useRemoveCartItem, useClearCart } from "@/hooks/query/use-cart";
import { useAuth } from "@/store/providers/auth-provider";
import { toast } from "sonner";
import { userApi } from "@/api/user";

const MAX_QUANTITY = 20;

// Utility function to check if a URL is a video
function isVideoUrl(url: string): boolean {
    if (!url) return false;
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv', '.m4v', '.3gp', '.ogv'];
    const lowerUrl = url.toLowerCase();
    return videoExtensions.some(ext => lowerUrl.includes(ext));
}

export default function CartPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading, currentUser } = useAuth();

    const { data: cart, isPending: cartLoading } = useCartQuery(!authLoading && isAuthenticated);
    const { mutateAsync: updateCartItem } = useUpdateCartItem();
    const { mutateAsync: removeCartItem } = useRemoveCartItem();
    const { mutateAsync: clearCartItems } = useClearCart();

    const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
    const [removingItemId, setRemovingItemId] = useState<string | null>(null);
    const [isClearing, setIsClearing] = useState(false);
    const [artistNames, setArtistNames] = useState<Record<string, string>>({});

    const items = useMemo(() => cart?.items ?? [], [cart?.items]);
    const currency = cart?.currency || "USD";

    // Fetch artist names for cart items
    useEffect(() => {
        const fetchArtistNames = async () => {
            if (!items.length) return;

            // Get unique artist IDs
            const uniqueArtistIds = Array.from(new Set(items.map(item => item.artistId)));

            // Fetch artist information for each unique artist ID
            const artistNamePromises = uniqueArtistIds.map(async (artistId) => {
                try {
                    const response = await userApi.getUserById(artistId);
                    if (response.success && response.data) {
                        return { artistId, username: response.data.username || "Unknown Artist" };
                    }
                    return { artistId, username: "Unknown Artist" };
                } catch (error) {
                    console.error(`Error fetching artist ${artistId}:`, error);
                    return { artistId, username: "Unknown Artist" };
                }
            });

            const artistData = await Promise.all(artistNamePromises);
            const namesMap: Record<string, string> = {};
            artistData.forEach(({ artistId, username }) => {
                namesMap[artistId] = username;
            });
            setArtistNames(namesMap);
        };

        fetchArtistNames();
    }, [items]);

    const dashboardLink = useMemo(() => {
        if (currentUser?.role === "artist") return "/artist/dashboard";
        if (currentUser?.role === "admin") return "/admin";
        if (currentUser?.role === "buyer") return "/buyer/dashboard";
        return "/explore-art";
    }, [currentUser?.role]);

    const getArtworkDetailsUrl = (artworkId: string) => {
        if (currentUser?.role === "artist") return `/artist/artwork/${artworkId}`;
        if (currentUser?.role === "admin") return `/admin/artwork/${artworkId}`;
        return `/buyer/artwork/${artworkId}`;
    };

    const formatCurrency = (value: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);

    const isLoading = authLoading || cartLoading;

    // Protection: Disable right-click context menu
    // useEffect(() => {
    //     const handleContextMenu = (e: MouseEvent) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     const handleDragStart = (e: DragEvent) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     const handleSelectStart = (e: Event) => {
    //         e.preventDefault();
    //         return false;
    //     };

    //     // Disable keyboard shortcuts for dev tools and save
    //     const handleKeyDown = (e: KeyboardEvent) => {
    //         // Disable F12 (DevTools)
    //         if (e.key === 'F12') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+I (DevTools)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'I') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+J (Console)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'J') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+Shift+C (Inspect Element)
    //         if (e.ctrlKey && e.shiftKey && e.key === 'C') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+U (View Source)
    //         if (e.ctrlKey && e.key === 'U') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+S (Save Page)
    //         if (e.ctrlKey && e.key === 's') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+P (Print - can be used to save)
    //         if (e.ctrlKey && e.key === 'p') {
    //             e.preventDefault();
    //             return false;
    //         }

    //         // Disable Ctrl+A (Select All)
    //         if (e.ctrlKey && e.key === 'a') {
    //             e.preventDefault();
    //             return false;
    //         }
    //     };

    //     // Add event listeners
    //     document.addEventListener('contextmenu', handleContextMenu);
    //     document.addEventListener('dragstart', handleDragStart);
    //     document.addEventListener('selectstart', handleSelectStart);
    //     document.addEventListener('keydown', handleKeyDown);

    //     // Add CSS to prevent selection and dragging
    //     const style = document.createElement('style');
    //     style.id = 'dashboard-protection-styles';
    //     style.textContent = `
    //         * {
    //             -webkit-user-select: none !important;
    //             -moz-user-select: none !important;
    //             -ms-user-select: none !important;
    //             user-select: none !important;
    //             -webkit-touch-callout: none !important;
    //             -webkit-user-drag: none !important;
    //             -khtml-user-drag: none !important;
    //             -moz-user-drag: none !important;
    //             -o-user-drag: none !important;
    //             user-drag: none !important;
    //         }
    //         input, textarea, [contenteditable="true"], [role="textbox"] {
    //             -webkit-user-select: text !important;
    //             -moz-user-select: text !important;
    //             -ms-user-select: text !important;
    //             user-select: text !important;
    //         }
    //         img {
    //             -webkit-user-select: none !important;
    //             -moz-user-select: none !important;
    //             -ms-user-select: none !important;
    //             user-select: none !important;
    //             -webkit-user-drag: none !important;
    //             -khtml-user-drag: none !important;
    //             -moz-user-drag: none !important;
    //             -o-user-drag: none !important;
    //             user-drag: none !important;
    //         }
    //     `;
    //     document.head.appendChild(style);

    //     // Cleanup
    //     return () => {
    //         document.removeEventListener('contextmenu', handleContextMenu);
    //         document.removeEventListener('dragstart', handleDragStart);
    //         document.removeEventListener('selectstart', handleSelectStart);
    //         document.removeEventListener('keydown', handleKeyDown);
    //         const styleElement = document.getElementById('dashboard-protection-styles');
    //         if (styleElement) {
    //             document.head.removeChild(styleElement);
    //         }
    //     };
    // }, []);

    const totals = useMemo(() => ({
        subtotal: cart?.subtotal ?? 0,
        discount: cart?.discountTotal ?? 0,
        total: cart?.total ?? cart?.subtotal ?? 0,
    }), [cart]);

    const handleRemoveItem = async (itemId: string) => {
        setRemovingItemId(itemId);
        try {
            await removeCartItem(itemId);
            toast.success("Item removed", {
                description: "The artwork was removed from your cart.",
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unable to remove this item.";
            toast.error("Remove failed", {
                description: message,
            });
        } finally {
            setRemovingItemId(null);
        }
    };

    const handleClearCart = async () => {
        setIsClearing(true);
        try {
            await clearCartItems();
            toast.success("Cart cleared", {
                description: "Your art cart is now empty.",
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unable to clear your cart right now.";
            toast.error("Clear failed", {
                description: message,
            });
        } finally {
            setIsClearing(false);
        }
    };

    const handleCheckout = () => {
        router.push("/checkout");
    };

    if (isLoading) {
        return (
            <div className="min-h-[100vh] flex items-center justify-center">
                <Loader />
            </div>
        );
    }

    if (!items.length) {
        return (
            <section className="px-4 sm:px-8 py-16 bg-paper min-h-[75vh] flex items-center justify-center">
                <div className="max-w-4xl mx-auto text-center bg-paper shadow-sm border border-gray-200 p-10">
                    <p className="uppercase tracking-[0.3em] text-sm text-gray-400 mb-4">Your Art Cart</p>
                    <h1 className="text-3xl font-semibold text-tangerine mb-4">Your cart needs some inspo</h1>
                    <p className="text-gray-600 mb-8">Browse our artists and fill your cart with their snazzy work</p>
                    <div className="flex justify-center">
                        <Link href={dashboardLink} className="transition-transform hover:scale-110 cursor-pointer">
                            <Image
                                src="/icon/tangerine_compass.svg"
                                alt="tangerine compass"
                                width={80}
                                height={120}
                                className="mx-auto"
                            />
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="px-4 sm:px-8 py-12 bg-paper min-h-[100vh]">
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="uppercase tracking-[0.3em] text-sm text-gray-400">Your Art Cart</p>
                        {/* <h1 className="text-3xl font-semibold text-night-sky">You have {items.length} {items.length === 1 ? "item" : "items"}</h1> */}
                    </div>
                    <Link href={dashboardLink} className="text-sm text-black-500 underline">
                        keep exploring
                    </Link>
                </div>

                <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                    <div className="space-y-4">
                        {items.map((item) => {
                            const artworkDetailsUrl = getArtworkDetailsUrl(item.artworkId);
                            return (
                                <div key={item.id} className="flex flex-col sm:flex-row gap-4 bg-paper border border-gray-200  p-4 shadow-sm">
                                    <Link
                                        href={artworkDetailsUrl}
                                        className="sm:w-40 sm:h-40 w-full h-64 relative overflow-hidden bg-mercury flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                                    >
                                        {item.thumbnailUrl ? (
                                            isVideoUrl(item.thumbnailUrl) ? (
                                                <video
                                                    src={item.thumbnailUrl}
                                                    className="w-full h-full object-cover"
                                                    muted
                                                    playsInline
                                                    preload="metadata"
                                                />
                                            ) : (
                                                <Image
                                                    src={item.thumbnailUrl}
                                                    alt={item.artworkTitle}
                                                    fill
                                                    sizes="(max-width: 640px) 100vw, 160px"
                                                    className="object-cover"
                                                    unoptimized={item.thumbnailUrl?.startsWith('http')}
                                                />
                                            )
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-sm text-gray-500">
                                                No preview
                                            </div>
                                        )}
                                    </Link>
                                    <div className="flex-1 flex flex-col gap-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <Link
                                                    href={artworkDetailsUrl}
                                                    className="text-xl font-semibold text-night-sky hover:text-tangerine hover:underline transition-colors cursor-pointer block"
                                                >
                                                    {item.artworkTitle}
                                                </Link>
                                                {item.licenseName && (
                                                    <p className="text-base text-gray-500 mt-1">{item.licenseName}</p>
                                                )}
                                                {artistNames[item.artistId] && (
                                                    <p className="text-base text-gray-500 mt-1">by {artistNames[item.artistId]}</p>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(item.id)}
                                                className="text-sm text-red-500 hover:underline"
                                                disabled={removingItemId === item.id}
                                            >
                                                {removingItemId === item.id ? "Removing..." : "Remove"}
                                            </button>
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                {/* <span className="text-sm text-gray-500">Quantity</span> */}
                                                <div className="flex items-center rounded-full border border-gray-200 overflow-hidden">
                                                    {/* <button
                                                    type="button"
                                                    className="px-3 py-1 text-lg text-night-sky disabled:text-gray-300"
                                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                                    disabled={item.quantity <= 1 || updatingItemId === item.id}
                                                >
                                                    <MinusIcon className="w-4 h-4" />
                                                </button> */}
                                                    {/* <span className="px-4 py-1 text-base font-medium">{item.quantity}</span> */}
                                                    {/* <button
                                                    type="button"
                                                    className="px-3 py-1 text-lg text-night-sky disabled:text-gray-300"
                                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                                    disabled={item.quantity >= MAX_QUANTITY || updatingItemId === item.id}
                                                >
                                                    <PlusIcon className="w-4 h-4" />
                                                </button> */}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-semibold text-night-sky">{formatCurrency(item.unitPrice * item.quantity)}</p>
                                                {/* <p className="text-sm text-gray-500">{formatCurrency(item.unitPrice)} each</p> */}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-paper border border-gray-200 p-6 shadow-sm h-fit">
                        <h2 className="text-xl font-semibold text-tangerine mb-4">Order summary</h2>
                        <div className="space-y-3 text-sm text-gray-600">
                            <div className="flex items-center justify-between">
                                <span>Subtotal</span>
                                <span className="font-medium text-night-sky">{formatCurrency(totals.subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span>Discounts</span>
                                <span className="font-medium text-tengerine">-{formatCurrency(totals.discount)}</span>
                            </div>
                            <div className="border-t border-dashed border-gray-200 pt-3 flex items-center justify-between text-base font-semibold text-night-sky">
                                <span>Total</span>
                                <span>{formatCurrency(totals.total)}</span>
                            </div>
                        </div>
                        <Button
                            variant="danger"
                            className="w-full mt-6 py-6 text-lg font-semibold"
                            onClick={handleCheckout}
                        >
                            Proceed to checkout
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full mt-3 py-5 text-base"
                            onClick={handleClearCart}
                            disabled={isClearing}
                        >
                            {isClearing ? "Clearing..." : "Clear cart"}
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}


