/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useState, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import Loader from "./loader";

interface ImageLightboxProps {
    isOpen: boolean;
    imageUrl: string;
    alt: string;
    onClose: () => void;
    className?: string;
    triggerRect?: DOMRect | null;
}

const ImageLightbox = ({
    isOpen,
    imageUrl,
    alt,
    onClose,
    className,
    triggerRect,
}: ImageLightboxProps) => {
    const [isAnimating, setIsAnimating] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const imageRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    // Reset image state when lightbox opens/closes
    useEffect(() => {
        if (isOpen) {
            setImageLoaded(false);
            setImageError(false);
        }
    }, [isOpen, imageUrl]);

    // Handle animation when opening
    useEffect(() => {
        if (isOpen && triggerRect) {
            setIsAnimating(true);
            // Use double requestAnimationFrame to ensure the initial state is rendered
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    // Then trigger the animation to final state
                    setTimeout(() => setIsAnimating(false), 10);
                });
            });
        } else {
            setIsAnimating(false);
        }
    }, [isOpen, triggerRect]);

    // Handle ESC key and body scroll lock
    useEffect(() => {
        const handleEscKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) onClose();
        };

        const preventTouchScroll = (e: TouchEvent) => {
            if (isOpen) {
                e.preventDefault();
            }
        };

        const preventWheelScroll = (e: WheelEvent) => {
            if (isOpen) {
                e.preventDefault();
            }
        };

        if (isOpen) {
            // Prevent scrolling on body and html
            const originalBodyOverflow = document.body.style.overflow;
            const originalHtmlOverflow = document.documentElement.style.overflow;
            const originalBodyPosition = document.body.style.position;
            const originalBodyWidth = document.body.style.width;
            const originalBodyHeight = document.body.style.height;

            document.body.style.overflow = "hidden";
            document.documentElement.style.overflow = "hidden";
            document.body.style.position = "fixed";
            document.body.style.width = "100%";
            document.body.style.height = "100%";

            document.addEventListener("keydown", handleEscKey);
            document.addEventListener("touchmove", preventTouchScroll, { passive: false });
            document.addEventListener("wheel", preventWheelScroll, { passive: false });

            return () => {
                document.body.style.overflow = originalBodyOverflow;
                document.documentElement.style.overflow = originalHtmlOverflow;
                document.body.style.position = originalBodyPosition;
                document.body.style.width = originalBodyWidth;
                document.body.style.height = originalBodyHeight;
                document.removeEventListener("keydown", handleEscKey);
                document.removeEventListener("touchmove", preventTouchScroll);
                document.removeEventListener("wheel", preventWheelScroll);
            };
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Calculate initial position and size if triggerRect is provided
    const getContainerStyle = () => {
        if (!triggerRect || !isAnimating) {
            return {};
        }

        return {
            position: 'fixed' as const,
            left: `${triggerRect.left}px`,
            top: `${triggerRect.top}px`,
            width: `${triggerRect.width}px`,
            height: `${triggerRect.height}px`,
        };
    };

    // Calculate final centered style
    const getFinalStyle = () => {
        if (isAnimating && triggerRect) {
            return {};
        }
        return {
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '90%',
            maxWidth: '95vw',
            height: '90vh',
            maxHeight: '95vh',
        };
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden">
            {/* Dark overlay background */}
            <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                    backgroundColor: "rgba(0, 16, 50, 0.74)",
                    opacity: isAnimating ? 0 : 1
                }}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Modal content - Fixed size container */}
            <div
                ref={imageRef}
                className={cn(
                    "relative z-10 transition-all duration-300 ease-out",
                    className
                )}
                style={{
                    width: isAnimating && triggerRect ? `${triggerRect.width}px` : '800px',
                    height: isAnimating && triggerRect ? `${triggerRect.height}px` : '500px',
                    left: isAnimating && triggerRect ? `${triggerRect.left}px` : '50%',
                    top: isAnimating && triggerRect ? `${triggerRect.top}px` : '50%',
                    transform: isAnimating && triggerRect ? 'none' : 'translate(-50%, -50%)',
                    position: 'fixed',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* X button - positioned at top right corner outside the modal */}
                <button
                    onClick={onClose}
                    className="absolute -top-12 -right-12 z-20 w-10 h-10 text-white flex items-center justify-center hover:opacity-80 transition-opacity"
                    aria-label="Close"
                >
                    <X size={28} strokeWidth={2.5} />
                </button>

                {/* Image container with fixed aspect ratio */}
                <div className="relative w-full h-full bg-transparent">
                    {/* Loading spinner */}
                    {!imageLoaded && !imageError && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Loader />
                        </div>
                    )}

                    {/* Error state */}
                    {imageError && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white bg-night-sky/50">
                            <p className="text-lg font-medium">Failed to load image</p>
                            <p className="text-sm opacity-75">The image may be temporarily unavailable</p>
                            <button
                                onClick={() => {
                                    setImageError(false);
                                    setImageLoaded(false);
                                    if (imgRef.current) {
                                        imgRef.current.src = imageUrl;
                                    }
                                }}
                                className="mt-2 px-4 py-2 bg-paper/20 hover:bg-paper/30 rounded-md transition-colors text-sm"
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {/* Actual image - fixed size with object-contain */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        ref={imgRef}
                        src={imageUrl}
                        alt={alt}
                        onLoad={() => setImageLoaded(true)}
                        onError={() => {
                            setImageError(true);
                            setImageLoaded(false);
                        }}
                        className={cn(
                            "w-full h-full object-contain",
                            imageLoaded ? "opacity-100" : "opacity-0",
                            "transition-opacity duration-300"
                        )}
                        loading="eager"
                    />
                </div>
            </div>
        </div>
    );
};

export default ImageLightbox;
