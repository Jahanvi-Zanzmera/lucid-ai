"use client";

import Image from "next/image";
import type { ReactElement } from "react";
import Link from "next/link";
import { Input, Button } from "@/components/ui";
import { useState, useRef } from "react";
import { Eye, EyeOff } from "lucide-react";
import { AuthFormSchema } from "@/types/auth-forms";
import { toast } from "sonner";

export default function AuthFormCard({ schema }: { schema: AuthFormSchema }): ReactElement {
    const {
        title,
        fields,
        helperBelowFields,
        primaryAction,
        secondaryAction,
        showSeparator = true,
        disclaimer,
        onSubmit,
        getFieldProps,
        getErrorText,
    } = schema;

    const formRef = useRef<HTMLFormElement>(null);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();

        // Validate all fields for empty/whitespace-only values and format
        const formData = new FormData(e.currentTarget);
        const validationErrors: string[] = [];

        fields.forEach((field) => {
            const value = formData.get(field.name);
            if (value !== null) {
                const trimmedValue = String(value).trim();
                if (trimmedValue === "") {
                    validationErrors.push(`${field.placeholder || field.name} cannot be empty`);
                    return;
                }

                // Additional validation for fullName, firstName, lastName
                if (field.name === "fullName" || field.name === "firstName" || field.name === "lastName") {
                    const fieldLabel = field.name === "fullName" ? "Full name" : field.name === "firstName" ? "First name" : "Last name";
                    if (trimmedValue.length < 2) {
                        validationErrors.push(`${fieldLabel} must be at least 2 characters`);
                    } else if (/\d/.test(trimmedValue)) {
                        validationErrors.push(`${fieldLabel} cannot contain numbers`);
                    } else if (!/^[A-Za-z]+(\s[A-Za-z]+)*$/.test(trimmedValue)) {
                        if (/\s{2,}/.test(trimmedValue)) {
                            validationErrors.push(`${fieldLabel} cannot contain multiple consecutive spaces`);
                        } else if (!/^[A-Za-z]/.test(trimmedValue)) {
                            validationErrors.push(`${fieldLabel} must start with a letter`);
                        } else {
                            validationErrors.push(`${fieldLabel} can only contain letters and single spaces`);
                        }
                    }
                }

                // Additional validation for username (if it exists as a separate field)
                if (field.name === "username") {
                    if (trimmedValue.length < 2) {
                        validationErrors.push("Username must be at least 2 characters");
                    } else if (!/^[a-zA-Z0-9._-]+$/.test(trimmedValue)) {
                        if (/\s/.test(trimmedValue)) {
                            validationErrors.push("Username cannot contain spaces");
                        } else {
                            validationErrors.push("Username can only contain letters, numbers, and these special characters: _ - .");
                        }
                    }
                }
            }
        });

        // Show toast if validation fails
        if (validationErrors.length > 0) {
            toast.error("Validation Error", {
                description: validationErrors.join(". "),
                classNames: { title: "text-red-600", description: "text-red-600" },
            });
            return;
        }

        // Trim all input values before submission
        fields.forEach((field) => {
            const input = e.currentTarget.querySelector(`[name="${field.name}"]`) as HTMLInputElement;
            if (input && input.value !== input.value.trim()) {
                input.value = input.value.trim();
            }
        });

        if (onSubmit) {
            onSubmit(e);
        }
    };

    return (
        <div
            className="min-h-screen w-full bg-night-sky flex items-center justify-center p-4 bg-cover bg-center"
            style={{ backgroundImage: "url(/icon/auth_background_vector.svg)" }}
        >
            <div className="relative z-10 w-full max-w-[340px] shadow-xl bg-paper flex flex-col">
                <div className="bg-tangerine flex items-center justify-center">
                    <Image
                        src="/logo/main-logo.svg"
                        alt="Lucid"
                        width={100}
                        height={100}
                        className="w-[180px] h-[100px] object-contain"
                        priority
                    />
                </div>

                <div className="flex flex-col px-6 py-7 gap-5">
                    <h1 className="text-night-sky font-montserrat font-semibold text-lg">{title}</h1>

                    <form
                        ref={formRef}
                        className="flex flex-col gap-5"
                        onSubmit={handleSubmit}
                    >
                        <div className="flex flex-col gap-3">
                            {fields.map((f) => {
                                const isPassword = (f.type ?? "text") === "password";
                                const fieldProps = getFieldProps ? (getFieldProps(f) as Record<string, unknown>) : {};
                                const isNameField = f.name === "fullName" || f.name === "firstName" || f.name === "lastName";
                                const isUsername = f.name === "username";

                                // Handle input filtering for fullName, firstName, lastName and username
                                const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
                                    let filteredValue = e.target.value;

                                    if (isNameField) {
                                        // Name fields: Allow letters and single spaces, but:
                                        // - Remove numbers and special characters
                                        // - Remove spaces at the start
                                        // - Replace multiple consecutive spaces with single space
                                        // - Remove spaces at the end (will be handled by trim on blur)
                                        filteredValue = filteredValue.replace(/[^A-Za-z\s]/g, ""); // Remove non-letters/non-spaces
                                        filteredValue = filteredValue.replace(/^\s+/, ""); // Remove leading spaces
                                        filteredValue = filteredValue.replace(/\s{2,}/g, " "); // Replace multiple spaces with single space
                                    } else if (isUsername) {
                                        // Username: Allow letters, numbers, and limited special chars (_, -, .), no spaces
                                        filteredValue = filteredValue.replace(/[^a-zA-Z0-9._-]/g, "");
                                    }

                                    if (e.target.value !== filteredValue) {
                                        e.target.value = filteredValue;
                                        // Trigger change events for react-hook-form
                                        const inputEvent = new Event("input", { bubbles: true });
                                        const changeEvent = new Event("change", { bubbles: true });
                                        e.target.dispatchEvent(inputEvent);
                                        e.target.dispatchEvent(changeEvent);
                                    }

                                    // Call original onChange if it exists
                                    if (fieldProps.onChange) {
                                        (fieldProps.onChange as (e: React.ChangeEvent<HTMLInputElement>) => void)(e);
                                    }
                                };

                                // Handle keydown to prevent space key
                                const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
                                    if (isUsername && e.key === " ") {
                                        // Username: prevent all spaces
                                        e.preventDefault();
                                    } else if (isNameField && e.key === " ") {
                                        // Name fields: allow space only if there's text before it and last char isn't already a space
                                        const currentValue = e.currentTarget.value;
                                        const cursorPosition = e.currentTarget.selectionStart || 0;
                                        const textBeforeCursor = currentValue.substring(0, cursorPosition);

                                        // Prevent space if:
                                        // - Field is empty (no text before cursor)
                                        // - Last character before cursor is already a space
                                        if (textBeforeCursor.trim().length === 0 || textBeforeCursor.endsWith(" ")) {
                                            e.preventDefault();
                                        }
                                    }
                                    // Call original onKeyDown if it exists
                                    if (fieldProps.onKeyDown) {
                                        (fieldProps.onKeyDown as (e: React.KeyboardEvent<HTMLInputElement>) => void)(e);
                                    }
                                };

                                // Add onBlur handler to trim whitespace
                                const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
                                    const trimmedValue = e.target.value.trim();
                                    if (e.target.value !== trimmedValue) {
                                        e.target.value = trimmedValue;
                                        // Trigger change events for react-hook-form
                                        const inputEvent = new Event("input", { bubbles: true });
                                        const changeEvent = new Event("change", { bubbles: true });
                                        e.target.dispatchEvent(inputEvent);
                                        e.target.dispatchEvent(changeEvent);
                                    }
                                    // Call original onBlur if it exists
                                    if (fieldProps.onBlur) {
                                        (fieldProps.onBlur as (e: React.FocusEvent<HTMLInputElement>) => void)(e);
                                    }
                                };

                                return (
                                    <div key={f.name} className="flex flex-col gap-1">
                                        {isPassword ? (
                                            <PasswordInput
                                                name={f.name}
                                                placeholder={f.placeholder}
                                                defaultValue={f.defaultValue}
                                                autoComplete={f.autoComplete}
                                                className="rounded-full"
                                                {...fieldProps}
                                                onBlur={handleBlur}
                                            />
                                        ) : (
                                            <Input
                                                name={f.name}
                                                type={f.type ?? "text"}
                                                placeholder={f.placeholder}
                                                defaultValue={f.defaultValue}
                                                autoComplete={f.autoComplete}
                                                className="rounded-full"
                                                {...fieldProps}
                                                onInput={handleInput}
                                                onKeyDown={handleKeyDown}
                                                onBlur={handleBlur}
                                                // uiSize="sm"
                                            />
                                        )}
                                        {getErrorText && (
                                            <span className="text-xs text-red-600 font-montserrat">
                                                {getErrorText(f)}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {helperBelowFields}

                        <Button
                            type="submit"
                            variant={primaryAction.variant ?? "primary"}
                            size="lg"
                            isFullWidth
                            disabled={primaryAction.disabled}
                        >
                            {primaryAction.label}
                        </Button>

                        {showSeparator && <div className="h-px w-full bg-[var(--color-grey)]" />}

                        {secondaryAction && (
                            secondaryAction.href ? (
                                <Link href={secondaryAction.href} className="w-full">
                                    <Button
                                        type={secondaryAction.type ?? "button"}
                                        variant={secondaryAction.variant ?? "secondary"}
                                        size="lg"
                                        isFullWidth
                                    >
                                        {secondaryAction.label}
                                    </Button>
                                </Link>
                            ) : (
                                <Button
                                    type={secondaryAction.type ?? "button"}
                                    variant={secondaryAction.variant ?? "secondary"}
                                    size="lg"
                                    isFullWidth
                                >
                                    {secondaryAction.label}
                                </Button>
                            )
                        )}
                    </form>

                    {disclaimer}
                </div>
            </div>
        </div>
    );
}

function PasswordInput(props: React.ComponentProps<typeof Input>) {
    const [visible, setVisible] = useState(false);
    const { onBlur, ...restProps } = props;

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const trimmedValue = e.target.value.trim();
        if (e.target.value !== trimmedValue) {
            e.target.value = trimmedValue;
            // Trigger change events for react-hook-form
            const inputEvent = new Event("input", { bubbles: true });
            const changeEvent = new Event("change", { bubbles: true });
            e.target.dispatchEvent(inputEvent);
            e.target.dispatchEvent(changeEvent);
        }
        // Call original onBlur if it exists
        if (onBlur) {
            onBlur(e);
        }
    };

    return (
        <div className="relative">
            <Input
                {...restProps}
                type={visible ? "text" : "password"}
                className="pr-12"
                onBlur={handleBlur}
                // uiSize="sm"
            />
            <button
                type="button"
                className="absolute inset-y-0 right-3 flex items-center text-night-sky/70"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
            >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    );
}

