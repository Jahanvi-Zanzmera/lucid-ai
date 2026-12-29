/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "@/components/ui/input-otp";
import { Button } from "@/components/ui";
import { authApi } from "@/api/auth";
import { useAppMutation } from "@/hooks/query/use-mutation";
import { toast } from "sonner";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";

const RESEND_COOLDOWN_SECONDS = 60; // 1 minute cooldown

export default function VerifyOtp() {
    const params = useSearchParams();
    const router = useRouter();
    const email = params.get("email") ?? "";
    const roleFromParams = params.get("role") ?? ""; // Only for display purposes in UI
    const [code, setCode] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const mutation = useAppMutation(authApi.verifyOtp);
    const resendMutation = useAppMutation(authApi.resendOtp);
    const cooldownIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Cleanup interval on unmount
    useEffect(() => {
        return () => {
            if (cooldownIntervalRef.current) {
                clearInterval(cooldownIntervalRef.current);
            }
        };
    }, []);

    // Countdown timer effect
    useEffect(() => {
        if (resendCooldown > 0) {
            cooldownIntervalRef.current = setInterval(() => {
                setResendCooldown((prev) => {
                    if (prev <= 1) {
                        if (cooldownIntervalRef.current) {
                            clearInterval(cooldownIntervalRef.current);
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (cooldownIntervalRef.current) {
                clearInterval(cooldownIntervalRef.current);
                cooldownIntervalRef.current = null;
            }
        }

        return () => {
            if (cooldownIntervalRef.current) {
                clearInterval(cooldownIntervalRef.current);
            }
        };
    }, [resendCooldown]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error("Missing email", { description: "Open this page from the sign up flow." });
            return;
        }
        if (code.length < 6) {
            toast.error("Invalid code", { description: "Please enter the 6-digit code." });
            return;
        }
        try {
            const res: any = await mutation.mutateAsync({ email, otp: code });
            const msg = typeof res?.message === "string" ? res.message : "Verified";
            toast.success("Verification successful", { description: msg });

            if (typeof window !== "undefined" && res?.data?.[0]) {
                const userData = res.data[0];
                localStorage.setItem("userId", userData.id);

                // Trust the API response - it comes directly from the database
                const userRole = userData.role;
                const termsAccepted = userData.termsAccepted;

                // Store verified email and role in localStorage
                localStorage.setItem("verifiedEmail", email);
                if (userRole) {
                    localStorage.setItem("userRole", userRole);
                }

                // Check if terms are accepted - redirect to terms page if not
                if (!termsAccepted) {
                    router.push(`/general-terms-of-service?email=${encodeURIComponent(email)}`);
                    return;
                }

                // Redirect based on role from API response
                if (userRole === "artist") {
                    router.push("/artist/onboarding");
                    return;
                }
            }

            // Default redirect to signin for non-artists
            router.push("/signin");
        } catch (err) {
            const e = err as { message?: string };
            toast.error("Verification failed", { description: e?.message || "Try again" });
        }
    };

    const handleResend = async () => {
        if (!email) {
            toast.error("Missing email", { description: "Open this page from the sign up flow." });
            return;
        }
        if (resendCooldown > 0) {
            toast.error("Please wait", { description: `You can resend the code in ${resendCooldown} second${resendCooldown !== 1 ? 's' : ''}.` });
            return;
        }
        try {
            const res = await resendMutation.mutateAsync({ email });
            const msg = typeof res?.message === "string" ? res.message : "Code sent";
            toast.success("Code resent", { description: msg });
            // Start cooldown timer
            setResendCooldown(RESEND_COOLDOWN_SECONDS);
        } catch (err) {
            const eMsg = getUserFriendlyErrorMessage(err);
            toast.error("Failed to resend", { description: eMsg });
            // If it's a rate limit error, start cooldown anyway
            if (eMsg.includes("wait") || eMsg.includes("PLEASE_WAIT")) {
                setResendCooldown(RESEND_COOLDOWN_SECONDS);
            }
        }
    };

    return (
        <div className="min-h-screen w-full bg-night-sky flex items-center justify-center p-4 bg-cover bg-center" style={{ backgroundImage: "url(/icon/auth_background_vector.svg)" }}>
            <form onSubmit={handleSubmit} className="bg-paper p-8 rounded-xl shadow-xl w-full max-w-[360px] flex flex-col gap-6">
                <div className="space-y-1">
                    <h1 className="text-night-sky font-montserrat font-semibold text-2xl">
                        {roleFromParams === "artist" ? "Verify your artist account" : "Verify your email"}
                    </h1>
                    <p className="text-sm text-night-sky/80">
                        Enter the 6-digit code sent to {email || "your email"}.
                        {roleFromParams === "artist" && (
                            <span className="block mt-1 text-xs text-night-sky/60">
                                After verification, you&apos;ll complete your artist application.
                            </span>
                        )}
                    </p>
                </div>

                <div className="flex justify-center">
                    <InputOTP maxLength={6} value={code} onChange={setCode}>
                        <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                        </InputOTPGroup>
                        <InputOTPSeparator />
                        <InputOTPGroup>
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                        </InputOTPGroup>
                    </InputOTP>
                </div>

                <div className="flex gap-3">
                    <Button type="submit" variant="primary" size="lg" isFullWidth disabled={mutation.isPending}>
                        {mutation.isPending ? "Verifying..." : "Verify"}
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        onClick={handleResend}
                        disabled={resendMutation.isPending || resendCooldown > 0}
                    >
                        {resendMutation.isPending
                            ? "Sending..."
                            : resendCooldown > 0
                                ? `Resend (${resendCooldown}s)`
                                : "Resend"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

