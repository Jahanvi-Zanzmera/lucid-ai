/* eslint-disable @typescript-eslint/no-unused-vars */
import type { OrderDetails, OrderItem } from '../types/checkout.types';

/**
 * Format currency value (assumes value is in dollars)
 */
export const formatCurrency = (value: number, currency: string = "USD"): string => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
    }).format(value);
};

/**
 * Get dashboard path based on user role
 */
export const getDashboardPath = (userRole?: string): string => {
    if (userRole === "artist") return "/artist/dashboard";
    if (userRole === "admin") return "/admin";
    return "/buyer/dashboard";
};

/**
 * Get order history path based on user role
 */
export const getOrderHistoryPath = (userRole?: string): string => {
    if (userRole === "artist") return "/artist/statistics?tab=ORDER%20HISTORY";
    return "/buyer/profile?tab=ORDER%20HISTORY";
};

/**
 * Transform cart items to order items
 */
export const transformCartItemsToOrderItems = (
    cartItems: Array<{
        id: string;
        artworkTitle: string;
        thumbnailUrl?: string;
        licenseName?: string;
        quantity: number;
        unitPrice: number;
    }>
): OrderItem[] => {
    return cartItems.map(item => ({
        id: item.id,
        artworkTitle: item.artworkTitle,
        thumbnailUrl: item.thumbnailUrl,
        licenseName: item.licenseName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
    }));
};

