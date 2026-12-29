// Shared types for schema-driven auth forms

import { FormEvent, ReactNode } from "react";

export type FieldConfig = {
    name: string;
    placeholder: string;
    type?: string;
    defaultValue?: string;
    autoComplete?: string;
    className?: string;
};

export type ActionConfig = {
    label: string;
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "ghost";
    href?: string;
    disabled?: boolean;
};

export type AuthFormSchema = {
    title: string;
    fields: FieldConfig[];
    helperBelowFields?: ReactNode;
    primaryAction: ActionConfig;
    secondaryAction?: ActionConfig;
    showSeparator?: boolean;
    disclaimer?: ReactNode;
    onSubmit?: (e: FormEvent<HTMLFormElement>) => void | Promise<void>;
    // Optionally provide field-level props (e.g., react-hook-form register)
    getFieldProps?: (field: FieldConfig) => Record<string, unknown>;
    // Optional error accessor for rendering field messages
    getErrorText?: (field: FieldConfig) => string | undefined;
};

