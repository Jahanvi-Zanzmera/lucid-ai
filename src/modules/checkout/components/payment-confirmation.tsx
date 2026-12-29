"use client";

import Loader from "@/components/ui/loader";
import { useAuth } from "@/store/providers/auth-provider";
import { PaymentSuccessContent } from "./payment-success-content";
import { PaymentFailedContent } from "./payment-failed-content";
import type { PaymentConfirmationProps } from "../types/checkout.types";

export default function PaymentConfirmation({
    status,
    paymentIntentId,
    errorMessage,
    orderDetails,
}: PaymentConfirmationProps) {
    const { currentUser } = useAuth();

    // Note: Cart clearing is handled by the backend based on purchase type
    // - Cart-based purchases: Backend clears the cart
    // - Direct purchases (Buy Now): Backend keeps the cart intact

    if (status === "processing") {
        return (
            <div className="h-screen flex items-center justify-center bg-paper overflow-hidden">
                <div className="max-w-2xl mx-auto px-4 text-center">
                    <Loader size="lg" text="Processing Your Payment" />
                    <p className="text-night-sky mt-6 opacity-70">
                        Please wait while we confirm your payment. This may take a few moments.
                    </p>
                </div>
            </div>
        );
    }

    if (status === "success") {
        return (
            <PaymentSuccessContent
                paymentIntentId={paymentIntentId}
                orderDetails={orderDetails}
            />
        );
    }

    // Failed state
    return (
        <PaymentFailedContent
            errorMessage={errorMessage}
            currentUserRole={currentUser?.role}
        />
    );
}
