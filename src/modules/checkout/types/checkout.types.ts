export type PaymentStatus = "idle" | "processing" | "success" | "failed";

export interface OrderItem {
    id: string;
    artworkTitle: string;
    thumbnailUrl?: string;
    licenseName?: string;
    quantity: number;
    unitPrice: number;
}

export interface OrderDetails {
    total: number;
    currency: string;
    items?: OrderItem[];
}

export interface CompletedPaymentData {
    paymentIntentId: string;
    timestamp: number;
}

export interface PaymentConfirmationData {
    status: "success" | "failed";
    paymentIntentId?: string;
    errorMessage?: string;
    orderDetails?: OrderDetails;
}

export interface PaymentConfirmationProps {
    status: "success" | "failed" | "processing";
    paymentIntentId?: string;
    errorMessage?: string;
    orderDetails?: OrderDetails;
}

