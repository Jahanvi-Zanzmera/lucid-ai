import { PAYMENT_STORAGE_KEYS, PAYMENT_TIMEOUTS } from './payment-constants';
import type { CompletedPaymentData, PaymentConfirmationData } from '../types/checkout.types';

/**
 * Payment Storage Utilities
 * Handles all sessionStorage operations for payment-related data
 */

export const paymentStorage = {
    /**
     * Store completed payment marker to detect back navigation
     */
    setCompletedPayment(paymentIntentId: string): void {
        if (typeof window === 'undefined') return;

        const data: CompletedPaymentData = {
            paymentIntentId,
            timestamp: Date.now(),
        };

        sessionStorage.setItem(PAYMENT_STORAGE_KEYS.COMPLETED_PAYMENT, JSON.stringify(data));
    },

    /**
     * Get completed payment data if it exists and is still valid
     */
    getCompletedPayment(): CompletedPaymentData | null {
        if (typeof window === 'undefined') return null;

        try {
            const stored = sessionStorage.getItem(PAYMENT_STORAGE_KEYS.COMPLETED_PAYMENT);
            if (!stored) return null;

            const data: CompletedPaymentData = JSON.parse(stored);
            const paymentTime = data.timestamp || 0;
            const expiryTime = Date.now() - PAYMENT_TIMEOUTS.COMPLETED_PAYMENT_EXPIRY;

            // Check if payment is still within expiry window
            if (paymentTime > expiryTime && data.paymentIntentId) {
                return data;
            } else {
                // Expired, remove it
                this.removeCompletedPayment();
                return null;
            }
        } catch (error) {
            console.error("Failed to parse completed payment data:", error);
            this.removeCompletedPayment();
            return null;
        }
    },

    /**
     * Remove completed payment marker
     */
    removeCompletedPayment(): void {
        if (typeof window === 'undefined') return;
        sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.COMPLETED_PAYMENT);
    },

    /**
     * Store payment confirmation data
     */
    setPaymentConfirmation(data: PaymentConfirmationData): void {
        if (typeof window === 'undefined') return;
        sessionStorage.setItem(PAYMENT_STORAGE_KEYS.PAYMENT_CONFIRMATION, JSON.stringify(data));
    },

    /**
     * Get payment confirmation data
     */
    getPaymentConfirmation(): PaymentConfirmationData | null {
        if (typeof window === 'undefined') return null;

        try {
            const stored = sessionStorage.getItem(PAYMENT_STORAGE_KEYS.PAYMENT_CONFIRMATION);
            if (!stored) return null;

            return JSON.parse(stored) as PaymentConfirmationData;
        } catch (error) {
            console.error("Failed to parse payment confirmation data:", error);
            return null;
        }
    },

    /**
     * Remove payment confirmation data
     */
    removePaymentConfirmation(): void {
        if (typeof window === 'undefined') return;
        sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.PAYMENT_CONFIRMATION);
    },

    /**
     * Remove direct checkout data
     */
    removeDirectCheckoutData(): void {
        if (typeof window === 'undefined') return;
        sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.DIRECT_CHECKOUT_DATA);
    },
};

