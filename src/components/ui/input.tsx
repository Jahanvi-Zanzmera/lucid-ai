import { forwardRef, InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    hasError?: boolean;
    uiSize?: "sm" | "md";
    rounded?: "md" | "full";
}

// Styles inspired by the provided design: subtle paper bg, rounded-full, thin tangerine border
const baseStyles =
    "w-full bg-paper text-night-sky placeholder-placeholder placeholder-[12px] border-[1px] font-montserrat font-normal text-[12px] tracking-[0.12em]";
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { className, hasError = false, uiSize = "md", rounded = "full", ...props },
    ref,
) {
    const sizeClass = uiSize === "sm" ? "px-4 py-2.5" : "px-5 py-5";
    const roundedClass = rounded === "md" ? "rounded-md" : "rounded-full";
    return (
        <input
            ref={ref}
            className={cn(
                baseStyles,
                sizeClass,
                roundedClass,
                hasError ? "border-red-500" : "border-tangerine",
                className,
            )}
            {...props}
        />
    );
});

export default Input;

