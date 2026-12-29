"use client";

import { forwardRef, InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
    label: string;
    id: string;
    labelPosition?: "left" | "right";
}

/**
 * Checkbox component with tangerine styling
 * Matches the design from RefineSidebar
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
    { className, label, id, checked, onChange, labelPosition = "right", ...props },
    ref
) {
    return (
        <div className={cn(
            "flex items-center group",
            labelPosition === "right" ? "justify-start gap-2" : "justify-between gap-2",
            className
        )}>
            {labelPosition === "left" && (
                <label 
                    htmlFor={id} 
                    className={cn(
                        "text-sm tracking-[0.02em] cursor-pointer transition-colors",
                        checked ? "text-tangerine" : "text-night-sky group-hover:text-tangerine"
                    )}
                >
                    {label}
                </label>
            )}
            <input
                ref={ref}
                type="checkbox"
                id={id}
                checked={checked}
                onChange={onChange}
                className="h-4 w-4 rounded-[3px] border border-tangerine appearance-none bg-transparent cursor-pointer bg-no-repeat bg-center [background-size:14px_14px] checked:bg-tangerine checked:bg-[url('/icon/check_icon.svg')] group-hover:border-tangerine flex-shrink-0"
                {...props}
            />
            {labelPosition === "right" && (
                <label 
                    htmlFor={id} 
                    className={cn(
                        "text-md cursor-pointer transition-colors",
                        checked ? "text-tangerine" : "text-night-sky group-hover:text-tangerine"
                    )}
                >
                    {label}
                </label>
            )}
        </div>
    );
});

export default Checkbox;
