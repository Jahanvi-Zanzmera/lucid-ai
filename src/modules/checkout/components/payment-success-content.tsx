/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Check, Download, Mail, Sparkles } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import { getOrderHistoryPath, formatCurrency } from "../utils/order-helpers";
import type { OrderDetails } from "../types/checkout.types";

interface PaymentSuccessContentProps {
    paymentIntentId?: string;
    orderDetails?: OrderDetails;
}

export function PaymentSuccessContent({
    paymentIntentId,
    orderDetails,
}: PaymentSuccessContentProps) {
    const router = useRouter();
    const { currentUser } = useAuth();
    const dashboardPath = currentUser?.role === "artist"
        ? "/artist/dashboard"
        : currentUser?.role === "admin"
            ? "/admin"
            : "/buyer/dashboard";

    const currencyFormatter = (value: number) => formatCurrency(value, orderDetails?.currency || "USD");

    return (
        <div className="h-screen bg-paper overflow-hidden flex flex-col">
            <div className="max-w-4xl mx-auto w-full px-4 py-6 flex-1 flex flex-col overflow-y-auto">
                {/* Success Header with Animation */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-6 flex-shrink-0"
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                            duration: 0.6,
                            type: "spring",
                            stiffness: 200
                        }}
                        className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 bg-paper relative"
                    >
                        <CheckCircle2 className="w-10 h-10 text-tangerine" />
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0] }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                repeatDelay: 1
                            }}
                            className="absolute inset-0 border-2 border-tangerine rounded-full"
                        />
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-3xl font-subheader uppercase font-bold text-tangerine mb-2"
                    >
                        Payment Successful
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-lg text-night-sky mb-1"
                    >
                        Your payment has been processed successfully.
                    </motion.p>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-sm text-night-sky opacity-70"
                    >
                        Your licenses have been assigned and are ready to use.
                    </motion.p>
                    {paymentIntentId && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="text-xs text-night-sky opacity-50 mt-2 font-mono"
                        >
                            Transaction ID: {paymentIntentId}
                        </motion.p>
                    )}
                </motion.div>

                {/* Order Summary */}
                {orderDetails && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-paper rounded-lg p-4 mb-4 flex-shrink-0"
                    >
                        <div className="flex items-center gap-2 mb-4">
                            <h2 className="text-lg font-semibold text-tangerine">
                                Order Summary
                            </h2>
                        </div>

                        {orderDetails.items && orderDetails.items.length > 0 && (
                            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                                {orderDetails.items.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 + index * 0.1 }}
                                        className="flex gap-3 pb-3 border-b border-mercury last:border-0"
                                    >
                                        <div className="w-16 h-16 relative flex-shrink-0 bg-mercury rounded overflow-hidden">
                                            {item.thumbnailUrl ? (
                                                <Image
                                                    src={item.thumbnailUrl}
                                                    alt={item.artworkTitle}
                                                    fill
                                                    className="object-cover"
                                                    unoptimized={item.thumbnailUrl?.startsWith('http')}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-xs text-night-sky opacity-50">
                                                    No image
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-night-sky truncate">
                                                {item.artworkTitle}
                                            </p>
                                            {item.licenseName && (
                                                <p className="text-sm text-night-sky opacity-70 mt-1">
                                                    {item.licenseName}
                                                </p>
                                            )}
                                            <p className="text-sm text-night-sky opacity-50 mt-1">
                                                Quantity: {item.quantity}
                                            </p>
                                            <p className="text-sm font-semibold text-night-sky mt-2">
                                                {currencyFormatter(item.unitPrice * item.quantity)}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                            className="border-t-2 border-tangerine pt-4"
                        >
                            <div className="flex items-center justify-between text-lg font-semibold">
                                <span className="text-night-sky">Total Paid</span>
                                <span className="text-tangerine text-xl">
                                    {currencyFormatter(orderDetails.total)}
                                </span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {/* Next Steps */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="bg-paper border border-grey-200 rounded-lg p-4 mb-4 flex-shrink-0"
                >
                    <h3 className="text-base font-semibold text-tangerine mb-3 flex items-center gap-2">
                        What&apos;s Next?
                    </h3>
                    <ul className="space-y-2 text-sm text-night-sky">
                        <motion.li
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 }}
                            className="flex items-start gap-3"
                        >
                            <Check className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>Your licenses have been automatically assigned to your account</span>
                        </motion.li>
                        <motion.li
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 }}
                            className="flex items-start gap-2"
                        >
                            <Download className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>You can download your licensed artwork from your profile page under the Order History tab</span>
                        </motion.li>
                        <motion.li
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.9 }}
                            className="flex items-start gap-2"
                        >
                            <Mail className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>A confirmation email has been sent to your registered email address</span>
                        </motion.li>
                    </ul>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex flex-col sm:flex-row gap-3 justify-center flex-shrink-0"
                >
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                            router.push(getOrderHistoryPath(currentUser?.role));
                        }}
                        className="min-w-[200px]"
                    >
                        View Order
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(dashboardPath)}
                        className="min-w-[200px]"
                    >
                        Keep Exploring
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}

