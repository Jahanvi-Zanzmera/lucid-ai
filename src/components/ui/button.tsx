import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center rounded-full transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed font-montserrat",
    {
        variants: {
            variant: {
                primary: "bg-night-sky text-paper font-semibold hover:bg-night-sky/90 focus-visible:ring-night-sky",
                secondary: "py-6 bg-paper text-base font-medium text-night-sky border-[2px] tracking-[0.01em] border-night-sky hover:bg-paper hover:border-tangerine  hover:text-tangerine focus-visible:ring-night-sky",
                outline: "bg-transparent text-night-sky border-[2px] border-night-sky hover:bg-paper hover:border-tangerine  hover:text-tangerine focus-visible:ring-night-sky",
                danger: "bg-tangerine text-paper font-semibold hover:bg-tangerine/90 focus-visible:ring-tangerine",
                ghost: "bg-transparent text-night-sky ",
                tangerine: "bg-tangerine text-paper font-medium hover:bg-tangerine/90 focus-visible:ring-tangerine",
                "aqua-marine": "bg-aqua-marine text-night-sky font-normal border border-aqua-marine",
                none: "bg-transparent text-tangerine border-none font-normal text-base",

            },
            size: {
                xs: "h-6 px-3 py-1 text-xs",
                sm: "h-9 px-4 text-sm",
                md: "h-11 px-6 text-base",
                lg: "h-12 px-8 text-lg",
                icon: "h-9 w-9 p-0",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "md",
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
    isFullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, isFullWidth = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                className={cn(
                    buttonVariants({ variant, size }),
                    isFullWidth && "w-full",
                    className
                )}
                ref={ref}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button, buttonVariants };
export default Button;

