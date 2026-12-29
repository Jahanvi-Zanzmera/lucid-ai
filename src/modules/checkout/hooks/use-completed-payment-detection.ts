import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { CHECKOUT_PATHS } from '../utils/payment-constants';
import type { PaymentStatus } from '../types/checkout.types';

interface UseCompletedPaymentDetectionProps {
    paymentStatus: PaymentStatus;
    confirmedPaymentIntents: Set<string>;
}

/**
 * Hook to detect if user is navigating back after successful payment
 * and redirect them appropriately
 */
export const useCompletedPaymentDetection = ({
    paymentStatus,
    confirmedPaymentIntents,
}: UseCompletedPaymentDetectionProps) => {
    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        if (typeof window === 'undefined') return;



        // Check URL params for successful payment redirect
        const paymentIntent = searchParams.get('payment_intent');
        const redirectStatus = searchParams.get('redirect_status');

        // If URL has successful payment params but we're not processing, user might be navigating back
        if (paymentIntent && redirectStatus === 'succeeded' && paymentStatus === 'idle') {
            // Check if this payment was already confirmed
            if (confirmedPaymentIntents.has(paymentIntent)) {
                // Already confirmed, redirect to confirmation
                router.replace(
                    `${CHECKOUT_PATHS.CONFIRMATION}?status=success&payment_intent=${paymentIntent}`
                );
            }
        }
    }, [router, searchParams, paymentStatus, confirmedPaymentIntents]);
};

