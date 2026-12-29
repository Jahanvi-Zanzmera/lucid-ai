"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { HorizontalSliderProps } from "./artwork-details.types";

export function HorizontalSlider({ children, className = "" }: HorizontalSliderProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollButtons = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const { scrollLeft, scrollWidth, clientWidth } = container;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1); // -1 for floating point precision
    }, []);

    const scrollLeft = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const scrollAmount = container.clientWidth * 0.8;
        container.scrollBy({
            left: -scrollAmount,
            behavior: 'smooth'
        });
    }, []);

    const scrollRight = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const scrollAmount = container.clientWidth * 0.8;
        container.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
        });
    }, []);

    // Handle horizontal wheel scroll with smooth animation
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        let animationId: number;
        let velocity = 0;
        const FRICTION = 0.95; // Damping factor for smooth deceleration
        const SENSITIVITY = 0.8; // Wheel sensitivity multiplier

        const animate = () => {
            if (Math.abs(velocity) > 0.1) {
                container.scrollBy({
                    left: velocity,
                    behavior: 'auto'
                });
                velocity *= FRICTION;
                animationId = requestAnimationFrame(animate);
            }
        };

        const handleWheel = (e: WheelEvent) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
                e.preventDefault();

                // Add to velocity with sensitivity adjustment
                velocity += e.deltaX * SENSITIVITY;

                // Start animation if not already running
                if (!animationId) {
                    animationId = requestAnimationFrame(animate);
                }
            }
        };

        container.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            container.removeEventListener('wheel', handleWheel);
            if (animationId) {
                cancelAnimationFrame(animationId);
            }
        };
    }, []);

    // Update scroll buttons on scroll
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const handleScroll = () => updateScrollButtons();
        container.addEventListener('scroll', handleScroll);
        return () => container.removeEventListener('scroll', handleScroll);
    }, [updateScrollButtons]);

    // Update scroll buttons when content changes
    useEffect(() => {
        const timer = setTimeout(() => {
            updateScrollButtons();
        }, 100);
        return () => clearTimeout(timer);
    }, [updateScrollButtons, children]);

    // Use effect to update buttons when container resizes
    useEffect(() => {
        const observer = new ResizeObserver(() => {
            updateScrollButtons();
        });

        if (scrollContainerRef.current) {
            observer.observe(scrollContainerRef.current);
        }

        return () => {
            observer.disconnect();
        };
    }, [updateScrollButtons]);

    return (
        <div className={`relative w-full max-w-full ${className}`}>
            {canScrollLeft && (
                <button
                    onClick={scrollLeft}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-paper rounded-full p-2 shadow-lg transition-all hover:scale-110 cursor-pointer"
                    aria-label="Scroll left"
                    type="button"
                >
                    <Image
                        src="/icon/left_tangerine.svg"
                        alt="Previous"
                        width={24}
                        height={24}
                        className="w-4 h-4"
                    />
                </button>
            )}
            <div
                ref={scrollContainerRef}
                className="overflow-x-auto overflow-y-hidden w-full scrollbar-hide"
                style={{
                    scrollBehavior: 'smooth',
                    scrollbarWidth: 'none', // Firefox
                    msOverflowStyle: 'none', // IE/Edge
                }}
            >
                <div className="flex gap-4 w-max">
                    {children}
                </div>
            </div>
            {canScrollRight && (
                <button
                    onClick={scrollRight}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-paper/90 hover:bg-paper rounded-full p-2 shadow-lg transition-all hover:scale-110 cursor-pointer"
                    aria-label="Scroll right"
                    type="button"
                >
                    <Image
                        src="/icon/right_tangerine.svg"
                        alt="Next"
                        width={24}
                        height={24}
                        className="w-4 h-4"
                    />
                </button>
            )}
            <style jsx>{`
                div::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
}

