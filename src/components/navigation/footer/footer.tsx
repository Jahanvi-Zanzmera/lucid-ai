"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";

// SVG paths for compass
const svgPaths = {
    p29f71200: "M39.6753 33.0989L39.6783 33.0999C39.6861 33.1038 39.6926 33.1079 39.6968 33.1116C39.7001 33.1145 39.7013 33.117 39.7017 33.1175L39.7027 33.1194L47.2617 44.6002C47.2585 44.6023 47.2557 44.6066 47.2509 44.609L47.25 44.609C47.2059 44.6312 47.1448 44.6287 47.1054 44.606C45.1813 43.4727 42.9607 42.7949 40.6591 42.6341L40.6542 42.6341C37.6131 42.4538 34.5869 43.1733 32.0595 44.6856C32.0344 44.7005 31.9968 44.7091 31.956 44.7022C31.9296 44.6976 31.9125 44.688 31.9023 44.6807L39.5113 33.1194L39.5123 33.1175C39.5148 33.1137 39.5299 33.0973 39.5679 33.0882C39.6061 33.0791 39.6454 33.0839 39.6753 33.0989Z",
};

function Compass() {
    return (
        <div className="h-full relative w-full">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 80 80">
                <g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="63.2774" x2="53.5342" y1="64.1398" y2="54.3966" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="63.2774" x2="53.5342" y1="64.1398" y2="54.3966" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="24.6317" x2="14.8885" y1="24.4101" y2="14.6669" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="24.6317" x2="14.8885" y1="24.4101" y2="14.6669" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="25.5156" x2="15.7724" y1="54.397" y2="64.1402" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="25.5156" x2="15.7724" y1="54.397" y2="64.1402" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeDasharray="4 4" strokeWidth="1.25" x1="64.1612" x2="54.418" y1="15.7491" y2="25.4923" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeDasharray="4 4" strokeWidth="1.25" x1="64.1612" x2="54.418" y1="15.7491" y2="25.4923" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="79.0269" x2="59.7575" y1="40.2526" y2="40.2526" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="79.0269" x2="59.7575" y1="40.2526" y2="40.2526" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="19.2694" y1="40.2529" y2="40.2529" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="19.2694" y1="40.2529" y2="40.2529" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="1.63919e-08" y2="19.2694" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="1.63919e-08" y2="19.2694" />
                    </g>
                    <g>
                        <line stroke="var(--stroke-0, #FFFBF8)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="59.7586" y2="79.028" />
                        <line stroke="var(--stroke-1, #F2FFB3)" strokeWidth="1.5" x1="40.2753" x2="40.2753" y1="59.7586" y2="79.028" />
                    </g>
                    <g>
                        <path d={svgPaths.p29f71200} fill="var(--fill-0, #F2FFB3)" />
                        <path d={svgPaths.p29f71200} stroke="var(--stroke-0, #FFFBF8)" />
                        <path d={svgPaths.p29f71200} stroke="var(--stroke-1, #F2FFB3)" />
                    </g>
                </g>
            </svg>
        </div>
    );
}

export default function Footer() {
    const pathname = usePathname();

    // Check if this is an auth or admin page (no background image)
    const isAuthPage = pathname?.startsWith("/signin") ||
        pathname?.startsWith("/signup") ||
        pathname?.startsWith("/forgot-password") ||
        pathname?.startsWith("/reset-password") ||
        pathname?.startsWith("/verify-otp") ||
        pathname?.startsWith("/signup-artist");
    const isAdminPage = pathname?.startsWith("/admin");
    const shouldShowBackground = !isAuthPage && !isAdminPage;
    const footerRef = useRef<HTMLElement>(null);
    const compassRefMobile = useRef<HTMLDivElement>(null);
    const compassRefTablet = useRef<HTMLDivElement>(null);
    const compassRefDesktop = useRef<HTMLDivElement>(null);
    const [compassRotation, setCompassRotation] = useState(0.261);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            // Try to find which compass is currently visible
            const compassRef = compassRefDesktop.current || compassRefTablet.current || compassRefMobile.current;
            if (!compassRef) return;

            const compassRect = compassRef.getBoundingClientRect();

            // Check if compass is actually visible (not hidden by CSS)
            if (compassRect.width === 0 || compassRect.height === 0) return;

            // Get the center of the compass
            const compassCenterX = compassRect.left + compassRect.width / 2;
            const compassCenterY = compassRect.top + compassRect.height / 2;

            // Calculate the angle from the compass center to the cursor
            const deltaX = e.clientX - compassCenterX;
            const deltaY = e.clientY - compassCenterY;
            const angleRad = Math.atan2(deltaY, deltaX);
            const angleDeg = (angleRad * 180) / Math.PI;

            // Rotate the compass to point towards the cursor
            // Add 90 degrees to align the pointer correctly
            setCompassRotation(angleDeg + 90);
        };

        window.addEventListener("mousemove", handleMouseMove);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
        };
    }, []);

    return (
        <footer
            ref={footerRef}
            className="w-full max-w-screen-x mx-auto mt-0 bg-night-sky"
            style={shouldShowBackground ? {
                backgroundImage: "url(/img/night-sky-bg.jpg)",
                backgroundSize: "cover",
                backgroundPosition: "center bottom",
                backgroundRepeat: "no-repeat",
                backgroundColor: "#001032"
            } as React.CSSProperties : {}}
        >
            <div className="w-full mx-auto px-12 py-12 font-montserrat text-paper font-normal">
                {/* Mobile/Tablet Layout */}
                <div className="lg:hidden">
                    {/* Compass centered at top (mobile and small tablet only) */}
                    <div className="flex justify-center mb-8 sm:mb-10 md:hidden">
                        <div
                            ref={compassRefMobile}
                            className="relative flex-shrink-0 flex items-center justify-center"
                            style={{ height: '72px', width: '72px', minHeight: '72px', minWidth: '72px' }}
                        >
                            <div
                                className="flex-none transition-transform duration-200 ease-out h-full w-full"
                                style={{ transform: `rotate(${compassRotation}deg)` }}
                            >
                                <Compass />
                            </div>
                        </div>
                    </div>

                    {/* Mobile: 2-column balanced layout */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:hidden">
                        <nav aria-label="Footer navigation" className="text-sm font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/about-us" className="hover:opacity-80 transition-opacity py-1 block">About Lucid</Link>
                                </li>
                                <li>
                                    <Link href="/support" className="hover:opacity-80 transition-opacity py-1 block">Support</Link>
                                </li>
                                <li>
                                    <Link href="/signup" className="hover:opacity-80 transition-opacity py-1 block">Create Account</Link>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Footer legal navigation" className="text-sm font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/terms-of-use" className="hover:opacity-80 transition-opacity py-1 block">Terms of Use</Link>
                                </li>
                                <li>
                                    <Link href="/privacy-policy" className="hover:opacity-80 transition-opacity py-1 block">Privacy Policy</Link>
                                </li>
                                <li>
                                    <Link href="/license-info" className="hover:opacity-80 transition-opacity py-1 block">Licensing Information</Link>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Footer social navigation" className="text-sm font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity py-1 block">LinkedIn</Link>
                                </li>
                                <li>
                                    <Link href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity py-1 block">Instagram</Link>
                                </li>
                                <li>
                                    <Link href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity py-1 block">X</Link>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Footer resources navigation" className="text-sm font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/find-creator" className="hover:opacity-80 transition-opacity py-1 block">Find Creators</Link>
                                </li>
                                <li>
                                    <Link href="/resources" className="hover:opacity-80 transition-opacity py-1 block">Resources</Link>
                                </li>
                            </ul>
                        </nav>
                    </div>

                    {/* Small Tablet (sm only): 3-column layout */}
                    <div className="hidden sm:grid md:hidden grid-cols-3 gap-6 items-start">
                        <nav aria-label="Footer navigation" className="text-sm font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/about-us" className="hover:opacity-80 transition-opacity">About Lucid</Link>
                                </li>
                                <li>
                                    <Link href="/support" className="hover:opacity-80 transition-opacity">Support</Link>
                                </li>
                                <li>
                                    <Link href="/signup" className="hover:opacity-80 transition-opacity">Create Account</Link>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Footer legal navigation" className="text-sm font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/terms-of-use" className="hover:opacity-80 transition-opacity">Terms of Use</Link>
                                </li>
                                <li>
                                    <Link href="/privacy-policy" className="hover:opacity-80 transition-opacity">Privacy Policy</Link>
                                </li>
                                <li>
                                    <Link href="/license-info" className="hover:opacity-80 transition-opacity">Licensing Information</Link>
                                </li>
                            </ul>
                        </nav>

                        <div className="flex flex-col gap-4">
                            <nav aria-label="Footer social navigation" className="text-sm font-normal">
                                <ul className="flex flex-col gap-3">
                                    <li>
                                        <Link href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">LinkedIn</Link>
                                    </li>
                                    <li>
                                        <Link href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">Instagram</Link>
                                    </li>
                                    <li>
                                        <Link href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">X</Link>
                                    </li>
                                </ul>
                            </nav>

                            <nav aria-label="Footer resources navigation" className="text-sm font-normal">
                                <ul className="flex flex-col gap-3">
                                    <li>
                                        <Link href="/find-creator" className="hover:opacity-80 transition-opacity">Find Creators</Link>
                                    </li>
                                    <li>
                                        <Link href="/resources" className="hover:opacity-80 transition-opacity">Resources</Link>
                                    </li>
                                </ul>
                            </nav>
                        </div>
                    </div>

                    {/* Medium Tablet (md): 5-column layout with compass in center (similar to desktop) */}
                    <div className="hidden md:grid lg:hidden grid-cols-5 gap-8 items-start">
                        <nav aria-label="Footer navigation" className="text-base font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/about-us" className="hover:opacity-80 transition-opacity">About Lucid</Link>
                                </li>
                                <li>
                                    <Link href="/support" className="hover:opacity-80 transition-opacity">Support</Link>
                                </li>
                                <li>
                                    <Link href="/signup" className="hover:opacity-80 transition-opacity">Create Account</Link>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Footer legal navigation" className="text-base font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/terms-of-use" className="hover:opacity-80 transition-opacity">Terms of Use</Link>
                                </li>
                                <li>
                                    <Link href="/privacy-policy" className="hover:opacity-80 transition-opacity">Privacy Policy</Link>
                                </li>
                                <li>
                                    <Link href="/license-info" className="hover:opacity-80 transition-opacity">Licensing Information</Link>
                                </li>
                            </ul>
                        </nav>

                        {/* Compass in center for medium tablet */}
                        <div className="flex justify-center items-start pt-2">
                            <div
                                ref={compassRefTablet}
                                className="relative flex-shrink-0 flex items-center justify-center"
                                style={{ height: '88px', width: '88px', minHeight: '88px', minWidth: '88px' }}
                            >
                                <div
                                    className="flex-none transition-transform duration-200 ease-out h-full w-full"
                                    style={{ transform: `rotate(${compassRotation}deg)` }}
                                >
                                    <Compass />
                                </div>
                            </div>
                        </div>

                        <nav aria-label="Footer social navigation" className="text-base font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">LinkedIn</Link>
                                </li>
                                <li>
                                    <Link href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">Instagram</Link>
                                </li>
                                <li>
                                    <Link href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">X</Link>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Footer resources navigation" className="text-base font-normal">
                            <ul className="flex flex-col gap-3">
                                <li>
                                    <Link href="/find-creator" className="hover:opacity-80 transition-opacity">Find Creators</Link>
                                </li>
                                <li>
                                    <Link href="/resources" className="hover:opacity-80 transition-opacity">Resources</Link>
                                </li>
                            </ul>
                        </nav>
                    </div>
                </div>

                {/* Desktop Layout - Unchanged */}
                <div className="hidden lg:flex flex-wrap items-start justify-between gap-10">
                    <nav aria-label="Footer navigation" className="text-base font-normal">
                        <ul className="flex flex-col gap-3">
                            <li>
                                <Link href="/about-us" className=" hover:opacity-80 transition-opacity">About Lucid</Link>
                            </li>
                            <li>
                                <Link href="/support" className="hover:opacity-80 transition-opacity">Support</Link>
                            </li>
                            <li>
                                <Link href="/signup" className="hover:opacity-80 transition-opacity">Create Account</Link>
                            </li>
                        </ul>
                    </nav>

                    <nav aria-label="Footer legal navigation" className="text-base font-normal">
                        <ul className="flex flex-col gap-3">
                            <li>
                                <Link href="/terms-of-use" className="hover:opacity-80 transition-opacity">Terms of Use</Link>
                            </li>
                            <li>
                                <Link href="/privacy-policy" className="hover:opacity-80 transition-opacity">Privacy Policy</Link>
                            </li>
                            <li>
                                <Link href="/license-info" className="hover:opacity-80 transition-opacity">Licensing Information</Link>
                            </li>
                        </ul>
                    </nav>

                    <div
                        ref={compassRefDesktop}
                        className="relative flex-shrink-0 flex items-center justify-center"
                        style={{ height: '96px', width: '96px', minHeight: '96px', minWidth: '96px' }}
                    >
                        <Link href="/explore-art" className="h-full w-full">
                            <div
                                className="flex-none transition-transform duration-200 ease-out h-full w-full"
                                style={{ transform: `rotate(${compassRotation}deg)` }}
                            >
                                <Compass />
                            </div>
                        </Link>
                    </div>

                    <nav aria-label="Footer social navigation" className="text-base font-normal">
                        <ul className="flex flex-col gap-3">
                            <li>
                                <Link href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">LinkedIn</Link>
                            </li>
                            <li>
                                <Link href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">Instagram</Link>
                            </li>
                            <li>
                                <Link href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">X</Link>
                            </li>
                        </ul>
                    </nav>

                    <nav aria-label="Footer resources navigation" className="text-base font-normal">
                        <ul className="flex flex-col gap-3">
                            <li>
                                <Link href="/find-creator" className="hover:opacity-80 transition-opacity">Find Creators</Link>
                            </li>
                            <li>
                                <Link href="/resources" className="hover:opacity-80 transition-opacity">Resources</Link>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </footer>
    );
}