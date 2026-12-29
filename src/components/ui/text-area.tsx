import { forwardRef, TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    hasError?: boolean;
}

const baseStyles =
    "w-full px-5 py-5 rounded-md bg-paper text-night-sky placeholder-placeholder placeholder-[12px] border-[1px] font-montserrat font-normal text-[12px] tracking-[0.12em]";

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
    { className, hasError = false, ...props },
    ref,
) {
    return (
        <textarea
            ref={ref}
            className={cn(baseStyles, hasError ? "border-red-500" : "border-tangerine", className)}
            {...props}
        />
    );
});

export default TextArea;

