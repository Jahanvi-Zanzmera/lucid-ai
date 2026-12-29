
export interface CartItem {
    id: string;
    artworkId: string;
    licenseId?: string;
    licenseType?: string;
    licenseName?: string;
    artistId: string;
    quantity: number;
    unitPrice: number;
    currency: string;
    artworkTitle: string;
    thumbnailUrl?: string;
    selectedAssetIndex?: number;
    assetId?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface Cart {
    id: string;
    buyerId: string;
    currency: string;
    items: CartItem[];
    subtotal: number;
    discountTotal: number;
    total: number;
    createdAt: string;
    updatedAt: string;
}

export interface AddCartItemRequest {
    artworkId: string;
    licenseId?: string;
    quantity?: number;
    selectedAssetIndex?: number; // Index of the asset selected when adding to cart
}

export interface UpdateCartItemRequest {
    quantity?: number;
}

export interface CheckoutIntentResponse {
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    cartId: string;
    breakdown: {
        subtotal: number;
        platformFee: number;
        total: number;
    };
}

export interface ConfirmPaymentRequest {
    paymentIntentId: string;
}

export interface ConfirmPaymentResponse {
    payments: Array<{
        id: string;
        buyerId: string;
        artistId: string;
        artworkId: string;
        type: 'license' | 'print';
        amount: number;
        currency: string;
        status: 'pending' | 'completed' | 'failed' | 'refunded';
    }>;
    licensesAssigned: boolean;
}

export interface CreateDirectCheckoutIntentRequest {
    artworkId: string;
    licenseIds?: string[];
    selectedAssetIndex?: number;
}

export interface DirectCheckoutIntentResponse {
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    artworkId: string;
    licenseIds: string[];
    licenses?: Array<{
        id?: string;
        name?: string;
        type?: string;
    }>;
    isDirectPurchase: boolean;
    breakdown: {
        subtotal: number;
        platformFee: number;
        total: number;
    };
}

export interface OrderHistoryItem {
    id: string;
    paymentId: string;
    artworkId: string;
    artworkTitle: string;
    artworkImage: string; // Non-watermarked URL
    artworkType?: 'image' | 'video'; // Asset type for video support
    artworkMimeType?: string; // MIME type for better detection
    artistId: string;
    artistName: string;
    artistAvatar: string;
    amount: number;
    currency: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    type: 'license' | 'print';
    licenseAssignment: {
        id: string;
        licenseType: string;
        usageRights: string[];
        restrictions: string[];
        assignedAt: string;
        expiresAt?: string;
    } | null;
    purchasedAt: string;
    provider: string;
    providerPaymentId: string;
}

export interface OrderHistoryResponse {
    orders: OrderHistoryItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
