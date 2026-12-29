"use client";

import { forwardRef } from "react";

export interface RadioButtonProps {
    id?: string;
    name: string;
    value: string;
    checked?: boolean;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    disabled?: boolean;
    label?: string;
    description?: string;
    className?: string;
    labelClassName?: string;
    inputClassName?: string;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "tangerine";
}

const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(
    ({
        id,
        name,
        value,
        checked = false,
        onChange,
        disabled = false,
        label,
        description,
        className = "",
        labelClassName = "",
        inputClassName = "",
        size = "md",
        variant = "tangerine"
    }, ref) => {
        const sizeClasses = {
            sm: "h-3 w-3",
            md: "h-4 w-4",
            lg: "h-5 w-5"
        };

        const dotSizeClasses = {
            sm: "h-1 w-1",
            md: "h-1.5 w-1.5",
            lg: "h-2 w-2"
        };

        const variantClasses = {
            default: "checked:bg-blue-600 checked:ring-blue-600 focus:ring-blue-600",
            tangerine: "checked:bg-tangerine checked:ring-tangerine focus:ring-tangerine"
        };

        const baseInputClasses = `
            ${sizeClasses[size]}
            appearance-none
            rounded-full
            border-0
            bg-paper
            ring-2
            ring-gray-300
            ${variantClasses[variant]}
            hover:ring-tangerine/50
            focus:ring-2
            focus:ring-offset-0
            disabled:opacity-50
            disabled:cursor-not-allowed
            disabled:ring-gray-200
            disabled:hover:ring-gray-200
            cursor-pointer
            transition-all
            duration-200
            relative
        `;

        const inputClasses = `${baseInputClasses} ${inputClassName}`.trim();

        return (
            <div className={`flex items-start space-x-3 ${className}`}>
                <div className="relative inline-flex items-center justify-center">
                    <input
                        ref={ref}
                        id={id}
                        type="radio"
                        name={name}
                        value={value}
                        checked={checked}
                        onChange={onChange}
                        disabled={disabled}
                        className={`${inputClasses} block align-middle`}
                    />
                    {/* Custom inner dot */}
                    {checked && (
                        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                            <div className={`${dotSizeClasses[size]} rounded-full bg-paper shadow-sm`} />
                        </div>
                    )}
                </div>
                {(label || description) && (
                    <div className="flex-1">
                        {label && (
                            <label
                                htmlFor={id}
                                className={`block text-sm font-medium text-gray-700 cursor-pointer hover:text-tangerine transition-colors ${disabled ? "opacity-50 cursor-not-allowed" : ""
                                    } ${labelClassName}`}
                            >
                                {label}
                            </label>
                        )}
                        {description && (
                            <p className={`mt-1 text-sm text-gray-500 ${disabled ? "opacity-50" : ""
                                }`}>
                                {description}
                            </p>
                        )}
                    </div>
                )}
            </div>
        );
    }
);

RadioButton.displayName = "RadioButton";

export default RadioButton;