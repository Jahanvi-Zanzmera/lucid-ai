/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, useState } from "react";

type SplashProps = {
    backgroundSrc?: string;
    logoSrc?: string;
};

export default function Splash({
    backgroundSrc = "/logo/splash_screen_bg.png",
    logoSrc = "/logo/white_logo_splash.png",
}: SplashProps) {
    const prefersReduced = useReducedMotion();
    const containerRef = useRef<HTMLElement | null>(null);
    const [bgWidthPx, setBgWidthPx] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 0);
    const [imageRatio, setImageRatio] = useState<number | null>(null);
    // Drive animation from the splash container's own scroll progress (full container travel)
    const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
    // Translate exactly the overflow width so the strip pans from first to last frame
    const overflowPx = Math.max(bgWidthPx - (typeof window !== "undefined" ? window.innerWidth : 0), 0) + 1; // +1 to ensure the far edge becomes visible
    const xRaw = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, -overflowPx]);
    const x = useSpring(xRaw, { stiffness: 120, damping: 20, mass: 0.25 });

    return (
        // 250svh container to guarantee enough scroll distance to traverse wide images
        <section ref={containerRef} className="relative h-[250svh] w-full bg-paper">
            <div className="sticky top-0 h-[100svh] overflow-hidden">
                {/* Background layer */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    {/* Make the image wider than the viewport so horizontal movement is visible */}
                    <motion.div className="absolute top-0 left-0 h-full will-change-transform" style={{ width: `${bgWidthPx}px`, x }}>
                        <Image
                            src={backgroundSrc}
                            alt="Splash background"
                            fill
                            sizes="100vw"
                            priority
                            className="object-cover object-left"
                            onLoadingComplete={(img) => {
                                // Compute the rendered width so the image fits the section height
                                const ratio = img.naturalWidth / img.naturalHeight;
                                setImageRatio(ratio);
                                const vh = typeof window !== "undefined" ? window.innerHeight : img.naturalHeight;
                                const widthPx = Math.ceil(vh * ratio);
                                setBgWidthPx(Math.max(widthPx, typeof window !== "undefined" ? window.innerWidth : widthPx));
                            }}
                        />
                    </motion.div>
                    {/* Edge fade mask for a soft vignette look */}
                    <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" />
                </div>

                {/* Center content */}
                <div className="relative z-10 h-full w-full flex flex-col items-center justify-center text-center">
                    <Image
                        src={logoSrc}
                        alt="Lucid logo"
                        width={420}
                        height={140}
                        priority
                        className="select-none"
                    />
                </div>

                {/* Top/Bottom blended vignettes to avoid visible seams */}
                <div className="pointer-events-none absolute top-0 left-0 right-0 h-24">
                    <div className="absolute inset-0 backdrop-blur-[2px]" />
                    <div className="absolute inset-0 bg-gradient-to-b from-paper/80 via-paper/40 to-transparent" />
                </div>
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24">
                    <div className="absolute inset-0 backdrop-blur-[2px]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-paper/80 via-paper/40 to-transparent" />
                </div>
            </div>
        </section>
    );
}

