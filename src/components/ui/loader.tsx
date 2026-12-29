"use client";

import Image from "next/image";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

interface LoaderProps {
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
    text?: string;
    showText?: boolean;
}

const iconPixelSize: Record<NonNullable<LoaderProps["size"]>, number> = {
    sm: 40,
    md: 56,
    lg: 72,
    xl: 88
};

const textSizeClasses: Record<NonNullable<LoaderProps["size"]>, string> = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
    xl: "text-lg"
};

export default function Loader({
    size = "md",
    className,
    text,
    showText = true
}: LoaderProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
            <motion.div
                className="relative"
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, ease: "linear", duration: 3 }}
                style={{
                    width: iconPixelSize[size],
                    height: iconPixelSize[size]
                }}
            >
                <Image
                    src="/icon/tangerine_compass.svg"
                    alt="Loading compass"
                    fill
                    className="object-contain"
                    sizes={`${iconPixelSize[size]}px`}
                    priority={false}
                />
            </motion.div>
            {showText && text && (
                <p className={cn("text-white/60 font-medium text-center", textSizeClasses[size])}>
                    {text}
                </p>
            )}
        </div>
    );
}

// Specialized loaders for different contexts
export function ProfileLoader({ className }: { className?: string }) {
    return (
        <Loader
            size="lg"
            text="Loading your profile..."
            className={className}
        />
    );
}

export function ImageLoader({ className }: { className?: string }) {
    return (
        <Loader
            size="md"
            text="Processing image..."
            className={className}
        />
    );
}

export function DataLoader({ className }: { className?: string }) {
    return (
        <Loader
            size="sm"
            text="Fetching data..."
            className={className}
        />
    );
}
