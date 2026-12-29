"use client";
import { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import styles from "../find-creator.module.css";
import { chunk } from "./utils";
import { imageList } from "./data";
import { CreatorItem } from "./types";
import { SlideLayout } from "./components/slide-layout";
import { CreatorModal } from "./components/creator-modal";

export default function FindCreator() {
    const slides = chunk(imageList, 3);
    const [selectedArtist, setSelectedArtist] = useState<CreatorItem | null>(null);
    const [isDesktop, setIsDesktop] = useState(false);
    const [hasAnimationPlayed, setHasAnimationPlayed] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);
    const wasIntersectingRef = useRef(false);

    // Framer Motion values for smooth spring animation (like animation.tsx)
    const leftWidthMotion = useMotionValue(100);
    const leftWidthSpring = useSpring(leftWidthMotion, {
        stiffness: 30,  // Lower = slower
        damping: 25,    // Lower = more bounce/smoothness
        mass: 1.5       // Higher = more inertia
    });

    const [leftWidth, setLeftWidth] = useState(100);

    // Subscribe to spring changes
    useEffect(() => {
        const unsubscribe = leftWidthSpring.on('change', (latest) => {
            setLeftWidth(latest);
        });
        return () => unsubscribe();
    }, [leftWidthSpring]);

    // Check desktop & trigger animation once
    useEffect(() => {
        const checkDesktop = () => {
            const desktop = window.innerWidth >= 640;
            setIsDesktop(desktop);
            if (!desktop) {
                setHasAnimationPlayed(false);
                wasIntersectingRef.current = false;
                leftWidthMotion.set(100);
            }
        };

        checkDesktop();
        window.addEventListener('resize', checkDesktop);

        // Intersection observer - trigger animation every time section enters/leaves view
        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                const isDesktopWidth = window.innerWidth >= 640;

                if (!isDesktopWidth) return;

                const isIntersecting = entry.isIntersecting;
                const wasIntersecting = wasIntersectingRef.current;

                // Forward animation: when entering view (scrolling down)
                // Only trigger if state changed from not intersecting to intersecting
                if (isIntersecting && !wasIntersecting) {
                    wasIntersectingRef.current = true;
                    // Delay to let user see full width first
                    setTimeout(() => {
                        // Animate from 100 to 50 using spring
                        leftWidthMotion.set(50);
                        setHasAnimationPlayed(true);
                    }, 600);
                }

                // Reverse animation: when leaving view (scrolling up)
                // Only trigger if state changed from intersecting to not intersecting
                if (!isIntersecting && wasIntersecting) {
                    wasIntersectingRef.current = false;
                    // Animate back from 50 to 100 using spring
                    leftWidthMotion.set(100);
                    setHasAnimationPlayed(false);
                }
            },
            { threshold: 0.4 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', checkDesktop);
        };
    }, [leftWidthMotion]);

    return (
        <>
            <section
                ref={sectionRef}
                className="flex flex-col sm:flex-row w-full h-auto sm:h-[700px] lg:h-[800px] relative"
            >
                {/* Left Section */}
                <motion.div
                    className={`relative flex items-stretch justify-center overflow-hidden bg-paper h-[300px] sm:h-[350px] md:h-auto
                        before:content-[''] before:absolute before:left-0 before:right-0 before:top-0 before:h-[40px] sm:before:h-[55px] before:bg-no-repeat before:bg-cover before:bg-center before:pointer-events-none before:z-10 before:-scale-y-100
                        after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[40px] sm:after:h-[55px] after:bg-no-repeat after:bg-cover after:bg-center after:pointer-events-none after:z-10
                        ${hasAnimationPlayed ? 'sm:flex-1 sm:min-w-[45%] sm:max-w-[55%]' : ''}`}
                    style={{
                        width: isDesktop ? `${leftWidth}%` : '100%',
                        minWidth: isDesktop ? `${leftWidth}%` : undefined,
                        maxWidth: isDesktop ? `${leftWidth}%` : '100%',
                    }}
                >
                    <Image
                        src="/img/landing-page/find-creator-contor.svg"
                        alt="Find Creators Background"
                        fill
                        priority
                        className="object-cover z-0"
                    />
                    <div className="absolute top-1/2 left-4 sm:left-6 md:left-8 z-10 transform -translate-y-1/2">
                        <Link
                            href="/find-creator"
                            className="font-subheader text-tangerine text-xl sm:text-2xl md:text-3xl lg:text-4xl tracking-widest hover:text-tangerine/80 transition-colors"
                            aria-label="Find creators"
                        >
                            FIND CREATORS°
                        </Link>
                    </div>
                </motion.div>

                {/* Right Section */}
                <motion.div
                    ref={(node) => {
                        if (node) {
                            // Add wheel listener for horizontal scrolling
                            node.addEventListener("wheel", (e) => {
                                if (e.deltaY !== 0) {
                                    // If we can scroll horizontally, do so
                                    if (
                                        (e.deltaY > 0 && node.scrollLeft < (node.scrollWidth - node.clientWidth)) ||
                                        (e.deltaY < 0 && node.scrollLeft > 0)
                                    ) {
                                        e.preventDefault();
                                        node.scrollLeft += e.deltaY;
                                    }
                                }
                            }, { passive: false });
                        }
                    }}
                    className={`${styles.noScrollbar} h-[700px] sm:h-[600px] md:h-full bg-paper overflow-x-scroll overflow-y-hidden flex flex-row items-stretch p-2 sm:p-3 md:p-4 lg:p-6 xl:p-8 gap-2 sm:gap-3 md:gap-4 lg:gap-5 border-t-2 border-t-tangerine sm:border-t-0 sm:border-l-2 sm:border-l-tangerine
                        ${hasAnimationPlayed ? 'sm:flex-1 sm:min-w-0' : ''}`}
                    style={{
                        width: isDesktop ? `${100 - leftWidth}%` : '100%',
                        minWidth: isDesktop ? `${100 - leftWidth}%` : undefined,
                    }}
                >
                    {slides.map((slide, idx) => (
                        <SlideLayout
                            key={idx}
                            slide={slide}
                            index={idx}
                            onCreatorClick={setSelectedArtist}
                        />
                    ))}
                </motion.div>
            </section>

            {selectedArtist && (
                <CreatorModal
                    artist={selectedArtist}
                    onClose={() => setSelectedArtist(null)}
                />
            )}
        </>
    );
}
