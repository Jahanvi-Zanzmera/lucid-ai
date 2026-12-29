"use client";

import { forwardRef } from "react";
import Checkbox from "./checkbox";

export interface CheckboxOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}

export interface CheckboxGroupProps {
    name: string;
    value?: string[];
    onChange?: (values: string[]) => void;
    options: CheckboxOption[];
    disabled?: boolean;
    className?: string;
    optionClassName?: string;
    size?: "sm" | "md" | "lg";
    orientation?: "vertical" | "horizontal";
    spacing?: "tight" | "normal" | "loose";
}

const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(
    ({
        name,
        value = [],
        onChange,
        options,
        disabled = false,
        className = "",
        optionClassName = "",
        size = "md",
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

        const handleChange = (optionValue: string, checked: boolean) => {
            if (!disabled && onChange) {
                if (checked) {
                    // Add to selection
                    onChange([...value, optionValue]);
                } else {
                    // Remove from selection
                    onChange(value.filter(v => v !== optionValue));
                }
            }
        };

        const wrapperGapClass = size === "sm" ? "gap-1" : size === "lg" ? "gap-3" : "gap-2";

        return (
            <div ref={ref} className={containerClasses}>
                {options.map((option) => (
                    <div key={option.value} className={optionClassName}>
                        <Checkbox
                            id={`${name}-${option.value}`}
                            name={`${name}-${option.value}`}
                            label={option.label}
                            checked={value.includes(option.value)}
                            onChange={(e) => handleChange(option.value, e.target.checked)}
                            disabled={disabled || option.disabled}
                            labelPosition="right"
                            className={wrapperGapClass}
                        />
                        {option.description && (
                            <p className={`ml-6 mt-1 text-sm text-gray-500 ${disabled || option.disabled ? "opacity-50" : ""
                                }`}>
                                {option.description}
                            </p>
                        )}
                    </div>
                ))}
            </div>
        );
    }
);

CheckboxGroup.displayName = "CheckboxGroup";

export default CheckboxGroup;
