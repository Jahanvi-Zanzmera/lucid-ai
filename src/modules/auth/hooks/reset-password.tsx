/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import AuthFormCard from "@/components/composed/auth/auth-form-card";
import { AuthFormSchema } from "@/types/auth-forms";
import { useForm } from "react-hook-form";
import { useAppMutation } from "@/hooks/query/use-mutation";
import { authApi } from "@/api/auth";
import { toast } from "sonner";
import { useSearchParams, useRouter } from "next/navigation";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";

type FormValues = { password: string; confirmPassword: string };

export default function ResetPassword() {
    const params = useSearchParams();
    const router = useRouter();
    const token = params.get("token") ?? "";
    const uid = params.get("uid") ?? "";
    const mutation = useAppMutation(authApi.resetPassword);
    const { register, handleSubmit, formState: { errors }, watch } = useForm<FormValues>();

    const onValid = async ({ password }: FormValues) => {
        if (!token || !uid) {
            toast.error("Invalid link", { description: "Missing or invalid token or uid." });
            return;
        }
        try {
            const res = await mutation.mutateAsync({ uid, token, newPassword: password });
            const msg = typeof res?.message === "string" ? res.message : "Your password has been reset.";
            toast.success("Password reset", { description: msg });
            router.push("/signin");
        } catch (err) {
            const eMsg = getUserFriendlyErrorMessage(err);
            toast.error("Reset failed", { description: eMsg, classNames: { title: "text-red-600", description: "text-red-600" } });
        }
    };

    const schema: AuthFormSchema = {
        title: "Reset password",
        fields: [
            { name: "password", type: "password", placeholder: "New password", autoComplete: "new-password" },
            { name: "confirmPassword", type: "password", placeholder: "Confirm password", autoComplete: "new-password" },
        ],
        helperBelowFields: (
            <div className="text-left text-[15px] tracking-[0.1em] font-medium">
                <Link href="/signin" className="font-montserrat underline text-night-sky">Back to sign in</Link>
            </div>
        ),
        primaryAction: { label: "Reset password", type: "submit", variant: "primary" },
        showSeparator: true,
        disclaimer: undefined,
        onSubmit: handleSubmit(onValid),
        getFieldProps: (field) => {
            const name = field.name as keyof FormValues;
            const rules = name === "password"
                ? {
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
                }
                : {
                    required: "Confirm password is required",
                    setValueAs: (value: string) => value?.trim(),
                    validate: (val: string) => {
                        if (!val || val.trim() === "") {
                            return "Confirm password cannot be empty or contain only spaces";
                        }
                        if (val !== watch("password")) {
                            return "Passwords do not match";
                        }
                        return true;
                    }
                };
            return { ...register(name, rules), hasError: Boolean((errors as any)[name]) };
        },
        getErrorText: (field) => {
            const name = field.name as keyof FormValues;
            return (errors as any)[name]?.message as string | undefined;
        },
    };

    return <AuthFormCard schema={schema} />;
}

