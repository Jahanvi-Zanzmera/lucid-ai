import { createApi } from "@/api/common/api-factory";
import axios from "@/lib/axios";
import type { Cart, AddCartItemRequest, UpdateCartItemRequest, CheckoutIntentResponse, ConfirmPaymentRequest, ConfirmPaymentResponse, CreateDirectCheckoutIntentRequest, DirectCheckoutIntentResponse, OrderHistoryResponse } from "./types";
import { ApiResponse } from "../common/types";
import { CreateLicenseCustomizationRequestPayload, LicenseCustomizationFilters, LicenseCustomizationRequest } from "../admin/types";

const buyerApiClient = createApi("/buyer");

export const cartApi = {
    getCart: () => buyerApiClient.get<Cart | null>("/cart"),
    addItem: (payload: AddCartItemRequest) => buyerApiClient.post<Cart>("/cart/items", payload),
    updateItem: (itemId: string, payload: UpdateCartItemRequest) => buyerApiClient.patch<Cart>(`/cart/items/${itemId}`, payload),
    removeItem: (itemId: string) => buyerApiClient.delete<Cart>(`/cart/items/${itemId}`),
    clearCart: () => buyerApiClient.delete<Cart | null>("/cart"),
};

export const buyerLicenseRequestsApi = {
    create: (payload: CreateLicenseCustomizationRequestPayload) =>
        buyerApiClient.post<LicenseCustomizationRequest>("/license-requests", payload) as Promise<ApiResponse<LicenseCustomizationRequest>>,
    list: (filters?: Partial<LicenseCustomizationFilters>) =>
        buyerApiClient.get<{ items: LicenseCustomizationRequest[]; page: number; limit: number; total: number; totalPages: number }>("/license-requests", filters) as Promise<ApiResponse<{ items: LicenseCustomizationRequest[]; page: number; limit: number; total: number; totalPages: number }>>,
};

export const checkoutApi = {
    createIntent: () => buyerApiClient.post<CheckoutIntentResponse>("/checkout/create-intent", {}),
    createDirectIntent: (payload: CreateDirectCheckoutIntentRequest) => buyerApiClient.post<DirectCheckoutIntentResponse>("/checkout/create-direct-intent", payload),
    confirmPayment: (payload: ConfirmPaymentRequest) => buyerApiClient.post<ConfirmPaymentResponse>("/checkout/confirm", payload),
};

export const orderApi = {
    getHistory: (params?: { page?: number; limit?: number }) =>
        buyerApiClient.get<OrderHistoryResponse>("/orders/history", params),
    downloadOrder: async (orderId: string) => {
        try {
            // Use axios directly for blob downloads to access response headers
            // The axios instance from @/lib/axios already handles authentication
            const response = await axios.get(`/buyer/orders/${orderId}/download`, {
                responseType: 'blob',
            });

            // Extract filename from Content-Disposition header or use default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `order_${orderId}.zip`;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            // Create blob URL and trigger download
            const blob = new Blob([response.data]);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error: unknown) {
            // Handle error - try to extract error message from blob response if available
            const axiosError = error as { response?: { data?: Blob | { message?: string } }; message?: string };
            if (axiosError.response?.data instanceof Blob) {
                try {
                    const text = await axiosError.response.data.text();
                    const errorData = JSON.parse(text) as { message?: string };
                    throw new Error(errorData.message || 'Failed to download order');
                } catch {
                    throw new Error('Failed to download order');
                }
            }
            const errorMessage =
                (axiosError.response?.data && typeof axiosError.response.data === 'object' && 'message' in axiosError.response.data
                    ? axiosError.response.data.message
                    : undefined) ||
                axiosError.message ||
                'Failed to download order';
            throw new Error(errorMessage);
        }
    },
    downloadInvoice: async (orderId: string) => {
        try {
            const response = await axios.get(`/buyer/orders/${orderId}/invoice`, {
                responseType: 'blob',
            });

            // Extract filename from Content-Disposition header or use default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `invoice_${orderId}.pdf`;
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            // Create blob URL and trigger download
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error: unknown) {
            const axiosError = error as { response?: { data?: Blob | { message?: string } }; message?: string };
            if (axiosError.response?.data instanceof Blob) {
                try {
                    const text = await axiosError.response.data.text();
                    const errorData = JSON.parse(text) as { message?: string };
                    throw new Error(errorData.message || 'Failed to download invoice');
                } catch {
                    throw new Error('Failed to download invoice');
                }
            }
            const errorMessage =
                (axiosError.response?.data && typeof axiosError.response.data === 'object' && 'message' in axiosError.response.data
                    ? axiosError.response.data.message
                    : undefined) ||
                axiosError.message ||
                'Failed to download invoice';
            throw new Error(errorMessage);
        }
    },
};

export * from "./types";


