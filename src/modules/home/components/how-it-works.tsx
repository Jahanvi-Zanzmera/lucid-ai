"use client";

import { useState, useRef, useEffect } from "react";
import DesktopView from "./how-it-works/desktop-view";
import MobileView from "./how-it-works/mobile-view";

export default function HowItWorks() {
    const [compassRotation, setCompassRotation] = useState(0.261);
    const containerRef = useRef<HTMLDivElement>(null);
    const compassRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!containerRef.current || !compassRef.current) return;

            const compassRect = compassRef.current.getBoundingClientRect();
            const compassCenterX = compassRect.left + compassRect.width / 2;
            const compassCenterY = compassRect.top + compassRect.height / 2;

            const deltaX = e.clientX - compassCenterX;
            const deltaY = e.clientY - compassCenterY;
            const angleRad = Math.atan2(deltaY, deltaX);
            const angleDeg = (angleRad * 180) / Math.PI;

            setCompassRotation(angleDeg + 90);
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative w-full min-h-screen overflow-hidden mt-20"
        >
            <div className="absolute bg-tangerine h-full left-1/2 top-0 -translate-x-1/2 w-full" />

            <div className="relative w-full min-h-screen overflow-hidden flex items-center justify-center">
                <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <DesktopView compassRef={compassRef} rotation={compassRotation} />
                    <MobileView rotation={compassRotation} />
                </div>
            </div>
        </div>
    );
}