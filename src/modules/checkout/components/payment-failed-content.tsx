"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDashboardPath } from "../utils/order-helpers";

interface PaymentFailedContentProps {
    errorMessage?: string;
    currentUserRole?: string;
}

export function PaymentFailedContent({
    errorMessage,
    currentUserRole,
}: PaymentFailedContentProps) {
    const router = useRouter();
    const dashboardPath = getDashboardPath(currentUserRole);

    return (
        <div className="h-screen bg-paper overflow-hidden flex flex-col">
            <div className="max-w-2xl mx-auto w-full px-4 py-6 flex-1 flex flex-col overflow-y-auto">
                {/* Failed Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-6 flex-shrink-0"
                >
                    <motion.div
                        initial={{ scale: 0, rotate: 180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{
                            duration: 0.6,
                            type: "spring",
                            stiffness: 200
                        }}
                        className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 bg-paper"
                    >
                        <XCircle className="w-10 h-10 text-tangerine" />
                    </motion.div>
                    <h1 className="text-3xl font-subheader uppercase font-bold text-tangerine mb-2">
                        Payment Failed
                    </h1>
                    <p className="text-lg text-night-sky mb-2">
                        We couldn&apos;t process your payment at this time.
                    </p>
                    {errorMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-paper border border-tangerine rounded-lg p-3 mt-3 text-left"
                        >
                            <p className="text-tangerine font-medium mb-1">Error Details:</p>
                            <p className="text-night-sky text-sm">{errorMessage}</p>
                        </motion.div>
                    )}
                </motion.div>

                {/* Helpful Information */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-paper border border-grey-200 rounded-lg p-4 mb-4 flex-shrink-0"
                >
                    <h3 className="text-base font-semibold text-tangerine mb-3 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        What can you do?
                    </h3>
                    <ul className="space-y-2 text-sm text-night-sky">
                        <li className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>Check that your payment method has sufficient funds</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>Verify your card details are correct</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>Try using a different payment method</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-tangerine mt-0.5 flex-shrink-0" />
                            <span>Contact your bank if the issue persists</span>
                        </li>
                    </ul>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-col sm:flex-row gap-3 justify-center flex-shrink-0 flex-wrap"
                >
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={() => router.push("/checkout")}
                        className="min-w-[150px]"
                    >
                        Try Again
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push("/cart")}
                        className="min-w-[150px]"
                    >
                        Back to Cart
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(dashboardPath)}
                        className="min-w-[150px] border-none text-tangerine underline"
                    >
                        Go to Dashboard
                    </Button>
                </motion.div>

                {/* Support */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-center mt-4 flex-shrink-0"
                >
                    <p className="text-night-sky text-xs">
                        Need help?{" "}
                        <Link href="/support" className="text-tangerine hover:underline">
                            Contact Support
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}

