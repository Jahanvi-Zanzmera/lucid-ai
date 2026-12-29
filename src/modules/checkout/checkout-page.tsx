/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import type { Stripe } from "@stripe/stripe-js";
import { getStripe } from "@/lib/stripe";
import { Button } from "@/components/ui/button";
import Loader from "@/components/ui/loader";
import Link from "next/link";
import { useCartQuery } from "@/hooks/query/use-cart";
import { useCreateCheckoutIntent } from "@/hooks/query/use-checkout";
import { useAuth } from "@/store/providers/auth-provider";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";
import PaymentProcessing from "./components/payment-processing";
import { CheckoutForm } from "./components/checkout-form";
import { CheckoutHeader } from "./components/checkout-header";
import { OrderSummary } from "./components/order-summary";
import { LicenseReview } from "./components/license-review";
import { useCompletedPaymentDetection } from "./hooks/use-completed-payment-detection";
import { usePaymentRedirect } from "./hooks/use-payment-redirect";
import { useDirectCheckoutData } from "./hooks/use-direct-checkout-data";
import { paymentStorage } from "./utils/payment-storage";
import { CHECKOUT_PATHS, PAYMENT_TIMEOUTS } from "./utils/payment-constants";
import { formatCurrency, getDashboardPath, transformCartItemsToOrderItems } from "./utils/order-helpers";
import type { PaymentStatus, OrderDetails } from "./types/checkout.types";

export default function CheckoutPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const isDirectCheckout = searchParams.get('direct') === 'true';
    const { isAuthenticated, isLoading: authLoading, currentUser } = useAuth();

    const isRedirect = searchParams.has('payment_intent') || searchParams.has('redirect_status');

    // Payment state
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
        isRedirect ? "processing" : "idle"
    );
    const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
    const [stripeError, setStripeError] = useState<string | null>(null);
    const [confirmedPaymentIntents, setConfirmedPaymentIntents] = useState<Set<string>>(new Set());
    const [paymentError, setPaymentError] = useState<string | null>(null);
    const [successPaymentIntentId, setSuccessPaymentIntentId] = useState<string | null>(null);
    const [checkoutIntentError, setCheckoutIntentError] = useState<string | null>(null);
    const [savedOrderDetails, setSavedOrderDetails] = useState<OrderDetails | null>(null);
    // License accepted state
    const [isLicenseAccepted, setIsLicenseAccepted] = useState(false);

    // Direct checkout data
    const { directCheckoutData, isLoadingDirectData } = useDirectCheckoutData({
        isDirectCheckout,
        currentUserRole: currentUser?.role,
    });

    // Cart query - fetch for cart-based checkout
    const shouldFetchCart = !authLoading &&
        isAuthenticated &&
        !isDirectCheckout;

    const { data: cart, isPending: cartLoading } = useCartQuery(shouldFetchCart);
    const effectiveCart = isDirectCheckout ? null : cart;

    // Checkout intent
    const { mutateAsync: createIntent, isPending: isCreatingIntent, data: checkoutData } = useCreateCheckoutIntent();

    // Dashboard path
    const dashboardPath = useMemo(() => getDashboardPath(currentUser?.role), [currentUser?.role]);

    // Custom hooks for payment management
    useCompletedPaymentDetection({
        paymentStatus,
        confirmedPaymentIntents,
    });

    usePaymentRedirect({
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
    });

    // Determine which checkout data to use
    const activeCheckoutData = isDirectCheckout ? directCheckoutData : checkoutData;

    // Load Stripe
    useEffect(() => {
        getStripe()
            .then((stripe) => {
                setStripePromise(Promise.resolve(stripe));
            })
            .catch((error) => {
                console.error("Failed to load Stripe:", error);
                setStripeError(error.message || "Failed to initialize payment system");
            });
    }, []);

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push("/auth/sign-in?redirect=/checkout");
        }
    }, [authLoading, isAuthenticated, router]);

    // Reset license acceptance when checkout data changes (e.g., different license selected)
    useEffect(() => {
        if (isDirectCheckout && activeCheckoutData?.paymentIntentId) {
            setIsLicenseAccepted(false);
        }
    }, [isDirectCheckout, activeCheckoutData?.paymentIntentId]);

    // Create checkout intent when cart is loaded (ONLY for cart-based checkout)
    useEffect(() => {
        if (isDirectCheckout || isRedirect) return;

        if (!shouldFetchCart || !effectiveCart) return;

        if (effectiveCart.items.length > 0 && !checkoutData && !isCreatingIntent && !checkoutIntentError) {
            createIntent().catch((error) => {
                console.error("Failed to create checkout intent:", error);
                const friendlyError = getUserFriendlyErrorMessage(error);
                setCheckoutIntentError(friendlyError);
                setStripeError(friendlyError);
            });
        }
    }, [effectiveCart, checkoutData, isCreatingIntent, createIntent, isDirectCheckout, checkoutIntentError, shouldFetchCart, isRedirect]);

    // Handle empty cart redirect
    useEffect(() => {
        if (isDirectCheckout || isRedirect) return;

        if (effectiveCart &&
            effectiveCart.items.length === 0 &&
            !cartLoading &&
            paymentStatus === "idle" &&
            !checkoutData) {

            // Check if user just completed a payment (navigating back)
            const completedPayment = paymentStorage.getCompletedPayment();
            if (completedPayment) {
                router.replace(
                    `${CHECKOUT_PATHS.CONFIRMATION}?status=success&payment_intent=${completedPayment.paymentIntentId}`
                );
                return;
            }

            router.push(CHECKOUT_PATHS.CART);
        }
    }, [effectiveCart, cartLoading, router, isDirectCheckout, paymentStatus, checkoutData, isRedirect]);

    // Redirect to confirmation page if payment succeeded or failed
    useEffect(() => {
        if (paymentStatus === "success" || paymentStatus === "failed") {
            if (savedOrderDetails) {
                paymentStorage.setPaymentConfirmation({
                    status: paymentStatus,
                    paymentIntentId: successPaymentIntentId || undefined,
                    errorMessage: paymentError || undefined,
                    orderDetails: savedOrderDetails,
                });
            }
            router.replace(
                `${CHECKOUT_PATHS.CONFIRMATION}?status=${paymentStatus}&payment_intent=${successPaymentIntentId || ''}`
            );
        }
    }, [paymentStatus, savedOrderDetails, successPaymentIntentId, paymentError, router]);

    const isLoading = authLoading ||
        (!isDirectCheckout && cartLoading) || // Don't block on isCreatingIntent if we are redirecting
        (isDirectCheckout && (isLoadingDirectData || !directCheckoutData)) ||
        !stripePromise ||
        (!isRedirect && !isDirectCheckout && isCreatingIntent); // Only block on creation if NOT redirecting

    // Prepare items for license review
    const licenseReviewItems = useMemo(() => {
        console.log("🔍 licenseReviewItems recalculating...");
        console.log("📦 activeCheckoutData:", activeCheckoutData);

        if (effectiveCart?.items) {
            console.log("✅ Using cart items:", effectiveCart.items);
            return effectiveCart.items;
        }

        if (isDirectCheckout && activeCheckoutData) {
            // For direct checkout, use the license details from the backend response
            const data = activeCheckoutData as any;
            console.log("📊 Direct checkout data:", data);
            const licenses = data.licenses || [];
            console.log("📜 Licenses array:", licenses);

            if (licenses.length > 0) {
                // Map licenses with their full details (type and name)
                const mappedLicenses = licenses.map((license: any) => ({
                    id: license.id,
                    artworkId: data.artworkId,
                    licenseId: license.id,
                    licenseType: license.type,
                    licenseName: license.name,
                }));
                console.log("✅ Mapped licenses:", mappedLicenses);
                return mappedLicenses;
            } else {
                // Fallback: If no licenses array, try using licenseIds (legacy)
                const licenseIds = data.licenseIds || [];
                console.log("⚠️ No licenses array, using licenseIds:", licenseIds);
                if (licenseIds.length > 0) {
                    return licenseIds.map((id: string) => ({
                        id: id,
                        artworkId: data.artworkId,
                        licenseId: id,
                        // Without license details, will default to personal in LicenseReview
                    }));
                } else {
                    // Return single default item
                    console.log("⚠️ No license data at all, returning default");
                    return [{
                        artworkId: data.artworkId,
                    }];
                }
            }
        }

        console.log("❌ No data available, returning empty array");
        return [];
    }, [effectiveCart, isDirectCheckout, activeCheckoutData]);

    // Early returns for different states
    if (stripeError) {
        return (
            <div className="min-h-[100vh] flex items-center justify-center bg-paper">
                <div className="text-center">
                    <p className="text-lg text-red-600 mb-4">{stripeError}</p>
                    <Link href={isDirectCheckout ? dashboardPath : CHECKOUT_PATHS.CART}>
                        <Button variant="outline">Return {isDirectCheckout ? "Home" : "to Cart"}</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const hasCheckoutData = activeCheckoutData && activeCheckoutData.clientSecret;

    if (isLoading) {
        return (
            <div className="min-h-[100vh] flex items-center justify-center bg-paper">
                <div className="text-center">
                    <Loader />
                </div>
            </div>
        );
    }

    if (paymentStatus === "processing") {
        return <PaymentProcessing />;
    }

    if (paymentStatus === "success" || paymentStatus === "failed") {
        return null;
    }

    // Empty cart message
    if (!isDirectCheckout && (!effectiveCart || effectiveCart.items.length === 0) && paymentStatus === "idle") {
        return (
            <div className="min-h-[100vh] flex items-center justify-center bg-paper">
                <div className="text-center">
                    <Link href={dashboardPath}>
                        <Button variant="outline">Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        );
    }

    if (!hasCheckoutData) {
        return (
            <div className="min-h-[100vh] flex items-center justify-center bg-paper">
                <div className="text-center">
                    <Loader />
                </div>
            </div>
        );
    }

    // Currency formatter
    const currency = isDirectCheckout
        ? (activeCheckoutData?.currency || "USD")
        : (effectiveCart?.currency || "USD");
    const currencyFormatter = (value: number) => formatCurrency(value, currency);

    // Order summary props
    const orderSummaryProps = {
        items: effectiveCart?.items,
        subtotal: (activeCheckoutData?.breakdown?.subtotal ?? 0) / 100,
        platformFee: (activeCheckoutData?.breakdown?.platformFee ?? 0) / 100,
        total: (activeCheckoutData?.breakdown?.total ?? 0) / 100,
        currency,
        isDirectCheckout,
        formatCurrency: currencyFormatter,
    };



    return (
        <div className="min-h-[100vh] bg-paper py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-8">
                <CheckoutHeader isDirectCheckout={isDirectCheckout} dashboardPath={dashboardPath} />

                <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(400px,1fr)]">
                    {/* Checkout Form or License Review */}
                    <div className="space-y-6">
                        {!isLicenseAccepted ? (
                            <LicenseReview
                                key={activeCheckoutData?.paymentIntentId || 'license-review'}
                                items={licenseReviewItems}
                                onAccept={() => setIsLicenseAccepted(true)}
                            />
                        ) : (
                            <div className="space-y-6">
                                {/* Back button to review licenses again */}
                                <button
                                    onClick={() => setIsLicenseAccepted(false)}
                                    className="text-sm text-gray-500 hover:text-night-sky flex items-center gap-1 mb-2 transition-colors"
                                >
                                    <span className="text-lg">←</span> Back to License Review
                                </button>

                                {stripePromise && (
                                    <Elements
                                        stripe={stripePromise}
                                        options={{
                                            clientSecret: activeCheckoutData.clientSecret,
                                            appearance: {
                                                theme: "stripe",
                                                variables: {
                                                    colorPrimary: "#FC4015", // tangerine color
                                                    colorBackground: "#FFFBF8",
                                                    colorText: "#001032",
                                                    colorDanger: "#EF4444",
                                                    spacingUnit: "4px",
                                                    borderRadius: "8px",
                                                },
                                            },
                                        }}
                                    >
                                        <CheckoutForm
                                            clientSecret={activeCheckoutData.clientSecret}
                                            paymentIntentId={activeCheckoutData.paymentIntentId}
                                            onPaymentSuccess={(paymentIntentId) => {
                                                setConfirmedPaymentIntents(prev => new Set(prev).add(paymentIntentId));
                                                setPaymentStatus("processing");
                                                setSuccessPaymentIntentId(paymentIntentId);

                                                // Save order details
                                                if (!isDirectCheckout && effectiveCart && activeCheckoutData) {
                                                    setSavedOrderDetails({
                                                        total: (activeCheckoutData?.breakdown?.total ?? 0) / 100,
                                                        currency: effectiveCart.currency || "USD",
                                                        items: transformCartItemsToOrderItems(effectiveCart.items),
                                                    });
                                                } else if (activeCheckoutData) {
                                                    setSavedOrderDetails({
                                                        total: (activeCheckoutData?.breakdown?.total ?? 0) / 100,
                                                        currency: activeCheckoutData?.currency || "USD",
                                                    });
                                                }

                                                // Add delay and set success status
                                                setTimeout(() => {
                                                    setPaymentStatus("success");
                                                    paymentStorage.setCompletedPayment(paymentIntentId);
                                                }, PAYMENT_TIMEOUTS.PROCESSING_DELAY);
                                            }}
                                            onPaymentFailed={(error) => {
                                                setPaymentStatus("failed");
                                                setPaymentError(error);
                                            }}
                                        />
                                    </Elements>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-6">
                        <OrderSummary {...orderSummaryProps} />

                        {/* Security Notice */}
                        <div className="p-4 rounded-lg text-sm text-tangerine">
                            <p className="font-medium mb-1"> Secure Payment</p>
                            <p>Your payment is processed securely by Stripe. We never store your card details.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
