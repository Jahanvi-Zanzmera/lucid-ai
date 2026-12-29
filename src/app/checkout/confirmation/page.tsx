"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PaymentConfirmation from "@/modules/checkout/components/payment-confirmation";

export default function PaymentConfirmationPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [confirmationData, setConfirmationData] = useState<{
        status: "success" | "failed";
        paymentIntentId?: string;
        errorMessage?: string;
        orderDetails?: {
            total: number;
            currency: string;
            items?: Array<{
                id: string;
                artworkTitle: string;
                thumbnailUrl?: string;
                licenseName?: string;
                quantity: number;
                unitPrice: number;
            }>;
        };
    } | null>(null);

    useEffect(() => {
        // Try to get data from sessionStorage first (more reliable)
        if (typeof window !== 'undefined') {
            const stored = sessionStorage.getItem('paymentConfirmation');
            if (stored) {
                try {
                    const data = JSON.parse(stored);
                    setConfirmationData(data);
                    // Clear from sessionStorage after reading
                    sessionStorage.removeItem('paymentConfirmation');
                    // Keep completedPayment marker for back navigation detection (will expire after 5 min)
                    return;
                } catch (error) {
                    console.error("Failed to parse payment confirmation data:", error);
                }
            }
        }

        // Fallback to URL params
        const status = searchParams.get('status') as "success" | "failed" | null;
        const paymentIntentId = searchParams.get('payment_intent') || undefined;

        if (status === "success" || status === "failed") {
            setConfirmationData({
                status,
                paymentIntentId,
            });
            // If we have a successful payment from URL params, ensure marker exists
            if (status === "success" && paymentIntentId && typeof window !== 'undefined') {
                sessionStorage.setItem('completedPayment', JSON.stringify({
                    paymentIntentId,
                    timestamp: Date.now()
                }));
            }
        } else {
            // No valid status, check if there's a completed payment marker
            if (typeof window !== 'undefined') {
                const completedPayment = sessionStorage.getItem('completedPayment');
                if (completedPayment) {
                    try {
                        const paymentData = JSON.parse(completedPayment);
                        const paymentTime = paymentData.timestamp || 0;
                        const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

                        if (paymentTime > fiveMinutesAgo && paymentData.paymentIntentId) {
                            // Redirect to confirmation with the payment data
                            router.replace(`/checkout/confirmation?status=success&payment_intent=${paymentData.paymentIntentId}`);
                            return;
                        } else {
                            // Payment was completed more than 5 minutes ago, clear the marker
                            sessionStorage.removeItem('completedPayment');
                        }
                    } catch (error) {
                        console.error("Failed to parse completed payment data:", error);
                        sessionStorage.removeItem('completedPayment');
                    }
                }
            }
            // No valid status and no completed payment, redirect to checkout
            router.replace('/checkout');
        }
    }, [searchParams, router]);

    if (!confirmationData) {
        return (
            <div className="min-h-[100vh] flex items-center justify-center bg-paper">
                <div className="text-center">
                    <p className="text-night-sky">Loading payment confirmation...</p>
                </div>
            </div>
        );
    }

    return (
        <PaymentConfirmation
            status={confirmationData.status}
            paymentIntentId={confirmationData.paymentIntentId}
            errorMessage={confirmationData.errorMessage}
            orderDetails={confirmationData.orderDetails}
        />
    );
}

