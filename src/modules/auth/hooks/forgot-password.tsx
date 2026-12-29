"use client";

import Link from "next/link";
import AuthFormCard from "@/components/composed/auth/auth-form-card";
import { AuthFormSchema } from "@/types/auth-forms";
import { useForm } from "react-hook-form";
import { useAppMutation } from "@/hooks/query/use-mutation";
import { authApi } from "@/api/auth";
import { toast } from "sonner";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";

export default function ForgotPassword() {
    const mutation = useAppMutation(authApi.forgotPassword);
    const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();

    const onValid = async ({ email }: { email: string }) => {
        try {
            const res = await mutation.mutateAsync({ email });
            const msg = typeof res?.message === "string" ? res.message : "We sent a reset link to your email.";
            toast.success("Email sent", { description: msg });
        } catch (err) {
            const eMsg = getUserFriendlyErrorMessage(err);
            toast.error("Request failed", { description: eMsg, classNames: { title: "text-red-600", description: "text-red-600" } });
        }
    };

    const schema: AuthFormSchema = {
        title: "Forgot password",
        fields: [
            { name: "email", type: "email", placeholder: "Email", autoComplete: "email" },
        ],
        helperBelowFields: (
            <div className="text-left text-[15px] tracking-[0.1em] font-medium">
                <Link href="/signin" className="font-montserrat underline text-night-sky">Back to sign in</Link>
            </div>
        ),
        primaryAction: { label: "Send reset link", type: "submit", variant: "primary" },
        showSeparator: true,
        disclaimer: undefined,
        onSubmit: handleSubmit(onValid),
        getFieldProps: (field) => {
            const name = field.name as "email";
            const rules = {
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
            return { ...register(name, rules), hasError: Boolean(errors[name as keyof typeof errors]) };
        },
        getErrorText: (field) => {
            const name = field.name as "email";
            return (errors[name] as { message?: string } | undefined)?.message;
        },
    };

    return <AuthFormCard schema={schema} />;
}

