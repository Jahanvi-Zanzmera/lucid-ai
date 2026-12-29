"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle2, CreditCard, Shield, Lock } from "lucide-react";
import Loader from "@/components/ui/loader";
import { CHECKOUT_PATHS } from "../utils/payment-constants";

type ProcessingStep = {
    id: string;
    label: string;
    icon: React.ReactNode;
    description: string;
};

const processingSteps: ProcessingStep[] = [
    {
        id: "validating",
        label: "Validating Payment",
        icon: <CreditCard className="w-6 h-6" />,
        description: "Verifying your payment details"
    },
    {
        id: "processing",
        label: "Processing Payment",
        icon: <Shield className="w-6 h-6" />,
        description: "Securely processing your transaction"
    },
    {
        id: "confirming",
        label: "Confirming Transaction",
        icon: <Lock className="w-6 h-6" />,
        description: "Finalizing your purchase"
    }
];

export default function PaymentProcessing() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(0);
    const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        // Cycle through steps to show progress
        const stepInterval = setInterval(() => {
            if (currentStep < processingSteps.length - 1) {
                // Mark current step as completed
                setCompletedSteps(prev => new Set(prev).add(processingSteps[currentStep].id));
                // Move to next step
                setCurrentStep(prev => prev + 1);
            } else {
                // Stay on last step
                setCompletedSteps(prev => new Set(prev).add(processingSteps[currentStep].id));
            }
        }, 2000); // Change step every 2 seconds

        return () => clearInterval(stepInterval);
    }, [currentStep]);

    // Check if all steps are completed and redirect
    useEffect(() => {
        const allStepsCompleted = completedSteps.size === processingSteps.length;

        if (allStepsCompleted && !isRedirecting) {
            let navigationTimer: NodeJS.Timeout | null = null;

            // Wait a moment to show completion, then fade out and redirect
            const redirectTimer = setTimeout(() => {
                setIsRedirecting(true);

                // Redirect after fade-out animation completes
                navigationTimer = setTimeout(() => {
                    router.push(`${CHECKOUT_PATHS.CONFIRMATION}?status=success`);
                }, 500); // Match fade-out duration
            }, 1500); // Show completion for 1.5 seconds

            return () => {
                clearTimeout(redirectTimer);
                if (navigationTimer) {
                    clearTimeout(navigationTimer);
                }
            };
        }
    }, [completedSteps, isRedirecting, router]);

    return (
        <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: isRedirecting ? 0 : 1 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="min-h-[100vh] flex items-center justify-center bg-paper py-12 px-4"
        >
            <div className="max-w-3xl w-full">
                {/* Main Processing Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-paper border border-grey-200 rounded-lg p-8 mb-6"
                >
                    {/* Header */}
                    <div className="text-center mb-8">
                        <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            transition={{
                                duration: 0.5,
                                repeat: Infinity,
                                repeatType: "reverse",
                                repeatDelay: 0.5
                            }}
                            className="inline-flex items-center justify-center w-24 h-24  rounded-full mb-6 bg-paper"
                        >
                            <Loader size="lg" />
                        </motion.div>
                        <h1 className="text-3xl font-bold text-tangerine mb-2">
                            Processing Your Payment
                        </h1>
                        <p className="text-night-sky opacity-70">
                            Please wait while we securely process your transaction
                        </p>
                    </div>

                    {/* Progress Steps */}
                    <div className="space-y-4 mb-8">
                        {processingSteps.map((step, index) => {
                            const isActive = index === currentStep;
                            const isCompleted = completedSteps.has(step.id);
                            const isUpcoming = index > currentStep;

                            return (
                                <motion.div
                                    key={step.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{
                                        opacity: isUpcoming ? 0.5 : 1,
                                        x: 0
                                    }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${isActive
                                        ? "border-tangerine bg-paper"
                                        : isCompleted
                                            ? "border-grey-200 bg-paper opacity-70"
                                            : "border-mercury bg-paper opacity-50"
                                        }`}
                                >
                                    {/* Icon */}
                                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-2 ${isActive
                                        ? "border-tangerine bg-paper"
                                        : isCompleted
                                            ? "border-grey-200 bg-paper"
                                            : "border-mercury bg-paper"
                                        }`}>
                                        <AnimatePresence mode="wait">
                                            {isCompleted ? (
                                                <motion.div
                                                    key="check"
                                                    initial={{ scale: 0, rotate: -180 }}
                                                    animate={{ scale: 1, rotate: 0 }}
                                                    exit={{ scale: 0, rotate: 180 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    <CheckCircle2 className={`w-6 h-6 ${isCompleted ? "text-tangerine" : "text-night-sky"
                                                        }`} />
                                                </motion.div>
                                            ) : (
                                                <motion.div
                                                    key="icon"
                                                    animate={isActive ? { rotate: 360 } : { rotate: 0 }}
                                                    transition={{
                                                        duration: 2,
                                                        repeat: isActive ? Infinity : 0,
                                                        ease: "linear"
                                                    }}
                                                    className={`${isActive ? "text-tangerine" : "text-night-sky opacity-50"
                                                        }`}
                                                >
                                                    {step.icon}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1">
                                        <h3 className={`font-semibold mb-1 ${isActive ? "text-tangerine" : "text-night-sky"
                                            }`}>
                                            {step.label}
                                        </h3>
                                        <p className={`text-sm ${isActive ? "text-night-sky" : "text-night-sky opacity-50"
                                            }`}>
                                            {step.description}
                                        </p>
                                    </div>

                                    {/* Active Indicator */}
                                    {isActive && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="w-3 h-3 rounded-full bg-tangerine"
                                        />
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Warning Banner */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-paper border-l-4 border-tangerine p-4 rounded-lg"
                    >
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-tangerine flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-tangerine mb-1">
                                    Important: Do not close this window
                                </p>
                                <p className="text-sm text-night-sky opacity-70">
                                    Your payment is being processed securely. Closing this page may interrupt the transaction and cause issues with your purchase.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Security Badge */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center"
                >
                    <div className="inline-flex items-center gap-2 text-sm text-night-sky opacity-60">
                        <Shield className="w-4 h-4" />
                        <span>Secured by Stripe</span>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
