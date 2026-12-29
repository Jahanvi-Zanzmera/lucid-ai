/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { AuthFormSchema } from "@/types/auth-forms";
import AuthFormCard from "@/components/composed/auth/auth-form-card";
import { useAppMutation } from "@/hooks/query/use-mutation";
import { authApi } from "@/api/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useAuth } from "@/store/providers/auth-provider";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";
import { ApiError } from "@/api/common/errors";

function useSignIn() {
    const router = useRouter();
    const { setAuthenticated, setCurrentUser } = useAuth();
    const mutation = useAppMutation(authApi.signIn);
    const resendOtpMutation = useAppMutation(authApi.resendOtp);
    const { register, handleSubmit, formState: { errors } } = useForm<{ identifier: string; password: string }>();

    const onSubmit = async (data: { identifier: string; password: string }) => {

        // Prevent double submission
        if (mutation.isPending) {
            return;
        }

        const { identifier: emailOrUsername, password } = data;

        try {
            const res = await mutation.mutateAsync({ emailOrUsername, password });
            const msg: string = typeof res?.message === "string" ? res.message : (res && typeof (res as { message?: unknown }).message === "object" ? ((res as { message?: { message?: string } }).message?.message ?? "Signed in")
                : "Signed in");

            // persist tokens and user data for auth-aware UI
            let accessToken: string | undefined;
            let refreshToken: string | undefined;
            try {
                if (typeof window !== "undefined") {
                    const { accessToken: token, refreshToken: rToken, user } = (res?.data ?? {}) as {
                        accessToken?: string;
                        refreshToken?: string;
                        user?: { id: string; email: string; username: string; role: string; status: string; termsAccepted?: boolean; }
                    };
                    accessToken = token;
                    refreshToken = rToken;

                    // 1) Set httpOnly cookies via route handler for SSR middleware
                    if (accessToken && refreshToken) {
                        try {
                            await fetch("/api/auth/set-session", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ accessToken, refreshToken }),
                            });
                        } catch (cookieErr) {
                            console.error("Failed to set session cookies:", cookieErr);
                        }
                    }

                    // 2) Keep localStorage for existing client flows (axios interceptor)
                    if (accessToken) localStorage.setItem("accessToken", accessToken);
                    if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
                    if (user) {
                        localStorage.setItem("currentUser", JSON.stringify(user));
                        setCurrentUser(user);
                    }
                    setAuthenticated(true);
                }
            } catch (storageErr) {
                console.error('Error storing auth data:', storageErr);
            }

            toast.success("Signed in", { description: msg, classNames: { title: "text-green-600", description: "text-green-600" } });

            // Check if there's a redirect destination stored (e.g., from onboarding)
            const redirectAfterSignIn = typeof window !== "undefined" ? localStorage.getItem("redirectAfterSignIn") : null;
            if (redirectAfterSignIn) {
                localStorage.removeItem("redirectAfterSignIn");
                router.replace(redirectAfterSignIn);
                return;
            }

            // Redirect based on user role
            if (res?.data?.user?.role) {
                switch (res.data.user.role) {
                    case "admin":
                        router.replace("/admin");
                        break;
                    case "buyer":
                        router.replace("/buyer/profile");
                        break;
                    case "artist":
                        // Route based on user status
                        // If status is "pending", user hasn't completed onboarding yet
                        if (res?.data?.user?.status === "pending") {
                            router.replace("/artist/onboarding");
                        } else {
                            // Status is "active", user has completed onboarding
                            router.replace("/artist/profile");
                        }
                        break;
                    default:
                        router.replace("/");
                }
            } else {
                router.replace("/");
            }

        } catch (err) {
            console.error('Sign in error:', err);

            // Get the error response - ApiError stores response data in 'details', Axios errors have 'response.data'
            const errorResponse = err instanceof ApiError ? err.details : (err as any)?.response?.data;

            const eMsg = getUserFriendlyErrorMessage(err);

            // Check if error is ACCOUNT_NOT_VERIFIED by checking both message and API response
            let isAccountNotVerified = eMsg.includes("not verified") || eMsg.includes("ACCOUNT_NOT_VERIFIED");
            let isTermsNotAccepted = eMsg.includes("terms") || eMsg.includes("TERMS_NOT_ACCEPTED");

            // Also check the actual error response for the error code
            if (errorResponse?.message === "ACCOUNT_NOT_VERIFIED") {
                isAccountNotVerified = true;
            }
            if (errorResponse?.message === "TERMS_NOT_ACCEPTED") {
                isTermsNotAccepted = true;
            }

            if (isTermsNotAccepted) {
                // Extract email directly from the error response
                let userEmail: string | null = null;

                // Get email from API response data
                if (errorResponse?.data) {
                    // Handle array format: data: [{ email: "carl@yopmail.com" }]
                    if (Array.isArray(errorResponse.data) && errorResponse.data.length > 0) {
                        userEmail = errorResponse.data[0]?.email || null;
                    }
                    // Handle object format: data: { email: "..." }
                    else if (typeof errorResponse.data === "object" && errorResponse.data.email) {
                        userEmail = errorResponse.data.email || null;
                    }
                }

                // Fallback: Extract email from identifier if it's an email
                if (!userEmail) {
                    const identifier = emailOrUsername.trim();
                    const isEmail = identifier.includes("@");
                    userEmail = isEmail ? identifier : null;
                }

                if (userEmail) {
                    toast.info("Terms acceptance required", {
                        description: "You must accept the terms and conditions to continue."
                    });
                    router.replace(`/general-terms-of-service?email=${encodeURIComponent(userEmail)}`);
                    return;
                } else {
                    toast.error("Terms not accepted", {
                        description: "Please sign in with your email address to accept terms.",
                        classNames: { title: "text-red-600", description: "text-red-600" }
                    });
                }
            } else if (isAccountNotVerified) {
                // Extract email directly from the error response
                let userEmail: string | null = null;

                // Get email from API response data
                if (errorResponse?.data) {
                    // Handle array format: data: [{ email: "carl@yopmail.com" }]
                    if (Array.isArray(errorResponse.data) && errorResponse.data.length > 0) {
                        userEmail = errorResponse.data[0]?.email || null;
                    }
                    // Handle object format: data: { email: "..." }
                    else if (typeof errorResponse.data === "object" && errorResponse.data.email) {
                        userEmail = errorResponse.data.email || null;
                    }
                }

                // Fallback: Extract email from identifier if it's an email
                if (!userEmail) {
                    const identifier = emailOrUsername.trim();
                    const isEmail = identifier.includes("@");
                    userEmail = isEmail ? identifier : null;
                }

                if (userEmail) {
                    // Automatically redirect to verify-otp page
                    toast.info("Account needs verification", {
                        description: "Redirecting to verification page..."
                    });

                    // Send OTP email in background (don't wait for it)
                    resendOtpMutation.mutate({ email: userEmail }, {
                        onSuccess: () => {
                            toast.success("Verification code sent", {
                                description: "Please check your email for the verification code."
                            });
                        },
                        onError: (error) => {
                            // Show error but continue with redirect
                            const errorMessage = getUserFriendlyErrorMessage(error);
                            toast.error("Failed to send verification code", {
                                description: errorMessage,
                                classNames: { title: "text-red-600", description: "text-red-600" }
                            });
                        }
                    });

                    // Store email in localStorage to ensure it's available on the verify-otp page
                    localStorage.setItem("verificationEmail", userEmail);

                    // Immediate redirect
                    router.replace(`/verify-otp?email=${encodeURIComponent(userEmail)}`);
                    return; // Exit early to prevent other error handling
                } else {
                    // If we don't have an email (signed in with username), show error with instructions
                    toast.error("Account not verified", {
                        description: "Please sign in with your email address to verify your account.",
                        classNames: { title: "text-red-600", description: "text-red-600" }
                    });
                }
            } else {
                toast.error("Sign in failed", {
                    description: eMsg,
                    classNames: { title: "text-red-600", description: "text-red-600" }
                });
            }
            // Don't redirect on error - stay on the same page
            // The form will remain visible for the user to retry
        }
    };

    return { onSubmit, register, errors, isLoading: mutation.isPending, handleSubmit };
}

export default function SignIn() {
    const { onSubmit, register, errors, isLoading, handleSubmit } = useSignIn();

    const schema: AuthFormSchema = {
        title: "Sign In",
        fields: [
            { name: "identifier", placeholder: "Email or Member Name", autoComplete: "username" },
            { name: "password", type: "password", placeholder: "Password", autoComplete: "current-password" },
        ],
        helperBelowFields: (
            <div className="text-left text-[15px] tracking-[0.1em] font-medium">
                <Link href="/forgot-password" className="font-montserrat underline text-night-sky">
                    Forgot your password?
                </Link>
            </div>
        ),
        primaryAction: {
            label: isLoading ? "Signing In..." : "Sign In",
            type: "submit",
            variant: "primary",
            disabled: isLoading
        },
        secondaryAction: { label: "Create an account", type: "button", variant: "secondary", href: "/signup" },
        showSeparator: true,
        disclaimer: (
            <p className="text-[10px] text-center leading-relaxed" style={{ color: "var(--color-grey)" }}>
                By signing in, you accept our&nbsp;
                <Link href="#" className="underline">Membership Agreement</Link>,&nbsp;
                <Link href="#" className="underline">Privacy Policy</Link>
                &nbsp;(including Use of Cookies and Other Technologies) and&nbsp;
                <Link href="#" className="underline">Terms of Use</Link>.
            </p>
        ),
        onSubmit: (e: React.FormEvent) => {
            e.preventDefault(); // Prevent page refresh
            e.stopPropagation(); // Stop event bubbling
            handleSubmit(onSubmit)(e); // Handle form submission with react-hook-form
        },
        getFieldProps: (field) => {
            const name = field.name as "identifier" | "password";
            const rules = name === "identifier"
                ? {
                    required: "Email or Member Name is required",
                    setValueAs: (value: string) => value?.trim(),
                    validate: (value: string) => {
                        if (!value || value.trim() === "") {
                            return "Email or Member Name cannot be empty or contain only spaces";
                        }
                        return true;
                    }
                }
                : {
                    required: "Password is required",
                    minLength: { value: 6, message: "Password must be at least 6 characters" },
                    setValueAs: (value: string) => value?.trim(),
                    validate: (value: string) => {
                        if (!value || value.trim() === "") {
                            return "Password cannot be empty or contain only spaces";
                        }
                        return true;
                    }
                };
            return { ...register(name, rules), hasError: Boolean(errors[name]) };
        },
        getErrorText: (field) => {
            const name = field.name as "identifier" | "password";
            return (errors as any)[name]?.message as string | undefined;
        },
    };

    return <AuthFormCard schema={schema} />;
}