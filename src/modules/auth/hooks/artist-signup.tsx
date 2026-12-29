"use client";

import Link from "next/link";
import AuthFormCard from "@/components/composed/auth/auth-form-card";
import { AuthFormSchema } from "@/types/auth-forms";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAppMutation } from "@/hooks/query/use-mutation";
import { authApi } from "@/api/auth";
import { useForm } from "react-hook-form";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";

function useArtistSignUp() {
    const router = useRouter();
    const mutation = useAppMutation(authApi.signUp);
    const { register, handleSubmit, formState: { errors } } = useForm<{ firstName: string; lastName: string; username: string; email: string; password: string }>();

    const onValid = async (values: { firstName: string; lastName: string; username: string; email: string; password: string }) => {
        const { firstName, lastName, username: usernameInput, email, password } = values;

        const fullName = `${firstName} ${lastName}`.trim();
        const username = usernameInput?.trim() || fullName;

        try {
            const res = await mutation.mutateAsync({
                username,
                email,
                password,
                fullName,
                role: "artist" // Explicitly set role as artist
            });
            const msg: string = typeof res?.message === "string"
                ? res.message
                : (res && typeof (res as { message?: unknown }).message === "object"
                    ? ((res as { message?: { message?: string } }).message?.message ?? "Artist account created")
                    : "Artist account created");
            toast.success("Artist account created", { description: msg });
            // Store username and full name in localStorage for onboarding auto-fill
            if (typeof window !== "undefined") {
                localStorage.setItem("signUpUsername", username);
                localStorage.setItem("signUpFullName", fullName);
            }
            // Redirect to OTP verification with email in query
            router.push(`/verify-otp?email=${encodeURIComponent(email)}&role=artist`);
        } catch (err) {
            const eMsg = getUserFriendlyErrorMessage(err);
            toast.error("Artist sign up failed", { description: eMsg, classNames: { title: "text-red-600", description: "text-red-600" } });
        }
    };

    return { onSubmit: handleSubmit(onValid), register, errors, isLoading: mutation.isPending };
}

export default function ArtistSignUp() {
    const { onSubmit, register, errors, isLoading } = useArtistSignUp();

    const schema: AuthFormSchema = {
        title: "Join as an Artist",
        fields: [
            { name: "firstName", placeholder: "First name", autoComplete: "given-name" },
            { name: "lastName", placeholder: "Last name", autoComplete: "family-name" },
            { name: "username", placeholder: "Username", autoComplete: "username" },
            { name: "email", type: "email", placeholder: "Email", autoComplete: "email" },
            { name: "password", type: "password", placeholder: "Password", autoComplete: "new-password" },
        ],
        helperBelowFields: (
            <div className="text-left text-[12px] tracking-[0.1em] font-medium">
                <span className="font-montserrat text-night-sky">Already have an account? </span>
                <Link href="/signin" className="font-montserrat underline text-night-sky">
                    Sign in
                </Link>
            </div>
        ),
        primaryAction: {
            label: isLoading ? "Creating account..." : "Create account",
            type: "submit",
            variant: "primary",
            disabled: isLoading
        },
        // secondaryAction: {
        //     label: "Back to sign in",
        //     type: "button",
        //     variant: "secondary",
        //     href: "/signin"
        // },
        showSeparator: true,
        disclaimer: (
            <div className="text-center">
                <p className="text-[10px] text-center leading-relaxed mb-2" style={{ color: "var(--color-grey)" }}>
                    By creating an artist account, you agree to our&nbsp;
                    <Link href="#" className="underline">Membership Agreement</Link>,&nbsp;
                    <Link href="#" className="underline">Privacy Policy</Link>
                    &nbsp;and&nbsp;
                    <Link href="#" className="underline">Terms of Use</Link>.
                </p>
                {/* <p className="text-[12px] font-medium text-night-sky">
                    After verification, you'll complete your artist application to showcase your work.
                </p> */}
            </div>
        ),
        onSubmit,
        getFieldProps: (field) => {
            const name = field.name as "firstName" | "lastName" | "username" | "email" | "password";
            let rules = {};

            if (name === "firstName" || name === "lastName") {
                rules = {
                    required: `${name === "firstName" ? "First" : "Last"} name is required`,
                    minLength: { value: 2, message: `${name === "firstName" ? "First" : "Last"} name must be at least 2 characters` },
                    maxLength: { value: 50, message: `${name === "firstName" ? "First" : "Last"} name must not exceed 50 characters` },
                    setValueAs: (value: string) => value?.trim(),
                    validate: (value: string) => {
                        const trimmed = value?.trim() || "";
                        if (!trimmed) {
                            return `${name === "firstName" ? "First" : "Last"} name cannot be empty`;
                        }
                        if (trimmed.length < 2) {
                            return `${name === "firstName" ? "First" : "Last"} name must be at least 2 characters`;
                        }
                        if (/\d/.test(trimmed)) {
                            return `${name === "firstName" ? "First" : "Last"} name cannot contain numbers`;
                        }
                        if (/\s{2,}/.test(trimmed)) {
                            return `${name === "firstName" ? "First" : "Last"} name cannot contain multiple consecutive spaces`;
                        }
                        if (!/^[A-Za-z]+(\s[A-Za-z]+)*$/.test(trimmed)) {
                            if (!/^[A-Za-z]/.test(trimmed)) {
                                return `${name === "firstName" ? "First" : "Last"} name must start with a letter`;
                            }
                            return `${name === "firstName" ? "First" : "Last"} name can only contain letters and single spaces`;
                        }
                        return true;
                    }
                };
            } else if (name === "username") {
                rules = {
                    required: "Username is required",
                    minLength: { value: 2, message: "Username must be at least 2 characters" },
                    maxLength: { value: 30, message: "Username must not exceed 30 characters" },
                    setValueAs: (value: string) => value?.trim(),
                    validate: (value: string) => {
                        if (!value || value.trim() === "") {
                            return "Username cannot be empty";
                        }
                        if (/\s/.test(value)) {
                            return "Username cannot contain spaces";
                        }
                        if (!/^[a-zA-Z0-9._-]+$/.test(value)) {
                            return "Username can only contain letters, numbers, and . _ -";
                        }
                        return true;
                    }
                };
            } else if (name === "email") {
                rules = {
                    required: "Email is required",
                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email format" },
                    setValueAs: (value: string) => value?.trim(),
                    validate: (value: string) => {
                        if (!value || value.trim() === "") {
                            return "Email cannot be empty or contain only spaces";
                        }
                        return true;
                    }
                };
            } else {
                // Default to password validation for the password field
                rules = {
                    required: "Password is required",
                    minLength: { value: 8, message: "Password must be at least 8 characters" },
                    pattern: { value: /^(?=.*[A-Za-z])(?=.*\d)[\w\W]{8,}$/, message: "Password must contain at least 1 letter and 1 number" },
                    setValueAs: (value: string) => value?.trim(),
                    validate: (value: string) => {
                        if (!value || value.trim() === "") {
                            return "Password cannot be empty or contain only spaces";
                        }
                        return true;
                    }
                };
            }
            return { ...register(name, rules), hasError: Boolean(errors[name]) };
        },
        getErrorText: (field) => {
            const name = field.name as "firstName" | "lastName" | "username" | "email" | "password";
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return (errors as any)[name]?.message as string | undefined;
        },
    };

    return <AuthFormCard schema={schema} />;
}
