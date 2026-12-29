/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import { AlertTriangle } from "lucide-react";
import { getStripeErrorMessage } from "../utils/stripe-errors";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";
import { useConfirmPayment } from "@/hooks/query/use-checkout";
import { paymentStorage } from "../utils/payment-storage";

interface CheckoutFormProps {
    clientSecret: string;
    paymentIntentId: string;
    onPaymentSuccess?: (paymentIntentId: string) => void;
    onPaymentFailed?: (error: string) => void;
}

export function CheckoutForm({
    clientSecret,
    paymentIntentId,
    onPaymentSuccess,
    onPaymentFailed,
}: CheckoutFormProps) {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { mutateAsync: confirmPayment } = useConfirmPayment();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!stripe || !elements) {
            setError("Payment system is not ready. Please refresh the page and try again.");
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            // Submit payment
            const { error: submitError } = await elements.submit();
            if (submitError) {
                const friendlyError = getStripeErrorMessage(submitError);
                setError(friendlyError);
                setIsProcessing(false);
                return;
            }

            // Confirm payment with Stripe
            // For payment methods like amazon_pay and cashapp, we need to provide return_url
            const returnUrl = `${window.location.origin}/checkout?payment_intent=${paymentIntentId}&redirect_status=success`;
            const result = await stripe.confirmPayment({
                elements,
                clientSecret,
                confirmParams: {
                    return_url: returnUrl,
                },
                redirect: "if_required",
            });

            if (result.error) {
                const friendlyError = getStripeErrorMessage(result.error);
                setError(friendlyError);
                setIsProcessing(false);
                onPaymentFailed?.(friendlyError);
                return;
            }

            // If payment requires redirect (amazon_pay, cashapp, etc.), Stripe will redirect
            // Otherwise, payment is complete and we can confirm on backend
            const paymentIntent = (result as any).paymentIntent;
            if (paymentIntent && paymentIntent.status === "succeeded") {
                // Check if we've already confirmed this payment (prevent duplicates)
                // Note: For redirects, confirmation happens in useEffect, so we skip here
                const urlParams = new URLSearchParams(window.location.search);
                const redirectStatus = urlParams.get('redirect_status');

                // Only confirm if not a redirect (redirects are handled in useEffect)
                if (redirectStatus !== 'succeeded') {
                    try {
                        // Confirm payment on backend
                        await confirmPayment(paymentIntentId);
                        // Notify parent that payment was confirmed
                        onPaymentSuccess?.(paymentIntentId);
                        // Clear sessionStorage after successful payment
                        paymentStorage.removeDirectCheckoutData();
                    } catch (confirmError: any) {
                        const friendlyError = getUserFriendlyErrorMessage(confirmError);
                        setError(friendlyError);
                        setIsProcessing(false);
                        onPaymentFailed?.(friendlyError);
                    }
                }
            } else if (paymentIntent && paymentIntent.status !== "succeeded") {
                const statusError = `Payment status: ${paymentIntent.status}. Please try again.`;
                setError(statusError);
                setIsProcessing(false);
                onPaymentFailed?.(statusError);
            }
            // If no paymentIntent returned, it means redirect happened (handled by useEffect)
        } catch (err: any) {
            const friendlyError = getUserFriendlyErrorMessage(err);
            setError(friendlyError);
            setIsProcessing(false);
            onPaymentFailed?.(friendlyError);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Warning banner during payment processing */}
            {isProcessing && (
                <div className="bg-paper border-l-4 border-tangerine p-4 rounded-lg">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <AlertTriangle className="w-5 h-5 text-tangerine" />
                        </div>
                        <div className="ml-3 flex-1">
                            <p className="text-sm font-medium text-tangerine">
                                Please do not close this window or navigate away
                            </p>
                            <p className="mt-1 text-sm text-night-sky">
                                Your payment is being processed. Closing this page may interrupt the transaction.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-paper border border-gray-200 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-night-sky mb-4">Payment Details</h3>
                <PaymentElement
                    options={{
                        layout: "tabs",
                    }}
                />
            </div>

            {error && (
                <div className="bg-paper border border-tangerine text-tangerine px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            <Button
                type="submit"
                variant="danger"
                className="w-full py-6 text-lg font-semibold"
                disabled={!stripe || isProcessing}
            >
                {isProcessing ? (
                    <span className="flex items-center gap-2">
                        <Loader className="w-5 h-5" />
                        Processing Payment...
                    </span>
                ) : (
                    "Complete Payment"
                )}
            </Button>
        </form>
    );
}

