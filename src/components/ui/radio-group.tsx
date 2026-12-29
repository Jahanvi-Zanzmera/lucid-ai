"use client";

import { forwardRef } from "react";
import RadioButton from "./radio-button";

export interface RadioOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}

export interface RadioGroupProps {
    name: string;
    value?: string;
    onChange?: (value: string) => void;
    options: RadioOption[];
    disabled?: boolean;
    className?: string;
    optionClassName?: string;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "tangerine";
    orientation?: "vertical" | "horizontal";
    spacing?: "tight" | "normal" | "loose";
}

const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
    ({
        name,
        value,
        onChange,
        options,
        disabled = false,
        className = "",
        optionClassName = "",
        size = "md",
        variant = "tangerine",
        orientation = "vertical",
        spacing = "normal"
    }, ref) => {
        const orientationClasses = {
            vertical: "flex flex-col",
            horizontal: "flex flex-row flex-wrap"
        };

        const spacingClasses = {
            tight: "space-y-1",
            normal: "space-y-3",
            loose: "space-y-4"
        };

        const horizontalSpacingClasses = {
            tight: "space-x-2",
            normal: "space-x-4",
            loose: "space-x-6"
        };

        const containerClasses = `
            ${orientationClasses[orientation]}
            ${orientation === "vertical" ? spacingClasses[spacing] : horizontalSpacingClasses[spacing]}
            ${className}
        `.trim();

        const handleChange = (optionValue: string) => {
            if (!disabled && onChange) {
                onChange(optionValue);
            }
        };

        return (
            <div ref={ref} className={containerClasses}>
                {options.map((option) => (
                    <RadioButton
                        key={option.value}
                        id={`${name}-${option.value}`}
                        name={name}
                        value={option.value}
                        checked={value === option.value}
                        onChange={() => handleChange(option.value)}
                        disabled={disabled || option.disabled}
                        label={option.label}
                        description={option.description}
                        className={optionClassName}
                        size={size}
                        variant={variant}
                    />
                ))}
            </div>
        );
    }
);

RadioGroup.displayName = "RadioGroup";

export default RadioGroup;
