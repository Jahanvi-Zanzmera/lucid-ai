/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useConfirmPayment } from '@/hooks/query/use-checkout';
import { paymentStorage } from '../utils/payment-storage';
import { CHECKOUT_PATHS, PAYMENT_TIMEOUTS } from '../utils/payment-constants';
import { getUserFriendlyErrorMessage } from '@/utils/error-handler';
import { transformCartItemsToOrderItems } from '../utils/order-helpers';
import type { PaymentStatus } from '../types/checkout.types';
import type { DirectCheckoutIntentResponse } from '@/api/buyer/types';

interface UsePaymentRedirectProps {
    isDirectCheckout: boolean;
    directCheckoutData: DirectCheckoutIntentResponse | null;
    checkoutData: any;
    effectiveCart: any;
    confirmedPaymentIntents: Set<string>;
    setConfirmedPaymentIntents: React.Dispatch<React.SetStateAction<Set<string>>>;
    setPaymentStatus: (status: PaymentStatus) => void;
    setSuccessPaymentIntentId: (id: string | null) => void;
    setSavedOrderDetails: (details: any) => void;
    setPaymentError: (error: string | null) => void;
}

/**
 * Hook to handle payment redirects (for amazon_pay, cashapp, etc.)
 */
export const usePaymentRedirect = ({
    isDirectCheckout,
    directCheckoutData,
    checkoutData,
    effectiveCart,
    confirmedPaymentIntents,
    setConfirmedPaymentIntents,
    setPaymentStatus,
    setSuccessPaymentIntentId,
    setSavedOrderDetails,
    setPaymentError,
}: UsePaymentRedirectProps) => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { mutateAsync: confirmPayment } = useConfirmPayment();

    useEffect(() => {
        const paymentIntent = searchParams.get('payment_intent');
        const redirectStatus = searchParams.get('redirect_status');

        if (paymentIntent && redirectStatus === 'succeeded') {
            // Prevent duplicate confirmation calls
            if (confirmedPaymentIntents.has(paymentIntent)) {
                return;
            }

            // Mark as confirmed to prevent duplicate calls
            setConfirmedPaymentIntents(prev => new Set(prev).add(paymentIntent));
            setPaymentStatus("processing");
            setSuccessPaymentIntentId(paymentIntent);

            // Payment was successful via redirect
            // Add minimum delay to ensure processing screen is visible
            const processingDelay = new Promise(resolve => setTimeout(resolve, PAYMENT_TIMEOUTS.PROCESSING_DELAY));

            Promise.all([confirmPayment(paymentIntent), processingDelay])
                .then(() => {
                    // Save order details BEFORE setting payment status to success
                    const currentCheckoutData = isDirectCheckout ? directCheckoutData : checkoutData;

                    if (!isDirectCheckout && effectiveCart) {
                        let totalAmount = (currentCheckoutData?.breakdown?.total ?? 0) / 100;

                        // Fallback: If total is 0 (due to missing checkoutData on redirect), calculate from items
                        if (totalAmount === 0 && effectiveCart.items) {
                            totalAmount = effectiveCart.items.reduce((acc: number, item: any) => acc + (item.unitPrice * item.quantity), 0);
                        }

                        setSavedOrderDetails({
                            total: totalAmount,
                            currency: effectiveCart.currency || "USD",
                            items: transformCartItemsToOrderItems(effectiveCart.items),
                        });
                    } else if (currentCheckoutData) {
                        // For direct checkout, save what we have
                        setSavedOrderDetails({
                            total: (currentCheckoutData?.breakdown?.total ?? 0) / 100,
                            currency: currentCheckoutData?.currency || "USD",
                        });
                    }

                    // Set status AFTER saving order details and minimum delay
                    setPaymentStatus("success");

                    // Store completed payment marker and clear sessionStorage
                    paymentStorage.setCompletedPayment(paymentIntent);
                    paymentStorage.removeDirectCheckoutData();
                })
                .catch((error) => {
                    console.error('Failed to confirm payment after redirect:', error);
                    const friendlyError = getUserFriendlyErrorMessage(error);
                    setPaymentStatus("failed");
                    setPaymentError(friendlyError);

                    // Remove from set on error so it can be retried
                    setConfirmedPaymentIntents(prev => {
                        const next = new Set(prev);
                        next.delete(paymentIntent);
                        return next;
                    });

                    // Clean up URL params
                    router.replace(CHECKOUT_PATHS.CHECKOUT, { scroll: false });
                });
        } else if (paymentIntent && redirectStatus === 'failed') {
            setPaymentStatus("failed");
            setPaymentError("Your payment could not be processed. Please try again.");
            // Clean up URL params
            router.replace(CHECKOUT_PATHS.CHECKOUT, { scroll: false });
        }
    }, [
        searchParams,
        confirmPayment,
        confirmedPaymentIntents,
        router,
        isDirectCheckout,
        directCheckoutData,
        checkoutData,
        effectiveCart,
        setConfirmedPaymentIntents,
        setPaymentStatus,
        setSuccessPaymentIntentId,
        setSavedOrderDetails,
        setPaymentError,
    ]);
};

