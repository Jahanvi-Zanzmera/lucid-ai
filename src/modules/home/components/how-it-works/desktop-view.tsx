"use client";

import { useState } from "react";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { Compass, CenterCircle, DashedLines } from "./index";
import styles from "../HowItWorks.module.css";
import React from 'react';

interface DesktopViewProps {
    compassRef: React.RefObject<HTMLDivElement | null>;
    rotation: number;
}

export default function DesktopView({ compassRef, rotation }: DesktopViewProps) {
    const [activeSection, setActiveSection] = useState<string | null>(null);

    const handleSectionClick = (sectionId: string) => {
        setActiveSection(activeSection === sectionId ? null : sectionId);
    };

    return (
        <div className="hidden md:block w-full h-full relative">
            <div className="absolute inset-0 pointer-events-none z-0 overflow-visible">
                <DashedLines />
            </div>
            <CenterCircle />
            <Compass ref={compassRef} rotation={rotation} />

            <div className="w-full h-full max-w-[1440px] xl:max-w-[1600px] 2xl:max-w-[1920px] mx-auto relative pointer-events-none">
                <div className={`${styles.headingContainer} pointer-events-auto`}>
                    <h2 className={styles.headingTitle}>
                        <div>HOW IT</div>
                        <div>WORKS</div>
                    </h2>
                </div>

                <div className="relative w-full overflow-visible pointer-events-auto" style={{
                    height: 'auto',
                    minHeight: '120vh', // Allow content to expand vertically
                    paddingTop: '2vh',
                    paddingBottom: '10vh'
                }}>
                    <div className="group">
                        {/* Desktop HITBOX - Left Side (Search) */}
                        <div
                            className={styles.hitboxSearch}
                            onMouseEnter={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
                                    setActiveSection('search');
                                }
                            }}
                            onMouseLeave={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                                    setActiveSection(null);
                                }
                            }}
                            onClick={() => handleSectionClick('search')}
                        ></div>

                        <div
                            onClick={() => handleSectionClick('search')}
                            className={`${styles.searchLabel} ${activeSection === 'search' ? styles.labelActive : 'z-10'}`}
                        >
                            <p className="text-keylime font-subheader uppercase text-xs sm:text-base lg:text-lg xl:text-xl">
                                search for artwork°
                            </p>
                        </div>

                        <div
                            className={`${styles.searchContent} ${activeSection === 'search' ? styles.isActive : ''} lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto lg:group-hover:z-20`}
                        >

                            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 md:gap-6 p-4 sm:p-0">
                                <div className="flex-shrink-0 w-full sm:w-[32%] md:w-[28%] lg:w-[26%] relative">
                                    <div className="relative w-full aspect-[4/5] rounded-md overflow-hidden">
                                        <Image
                                            src="/img/landing-page/search-artwork.jpg"
                                            alt="Search artwork example"
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-4 sm:gap-5 flex-1 self-start">
                                    <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:gap-x-8 sm:gap-y-4 w-full items-center">
                                        <Checkbox
                                            id="cinematic"
                                            label="Cinematic"
                                            checked={true}
                                            onChange={() => { }}
                                            labelPosition="left"
                                            className="[&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime [&_input]:h-4 [&_input]:w-4 [&_input]:sm:h-[18px] [&_input]:sm:w-[18px] [&_input]:!border-keylime [&_input]:hover:!border-keylime [&_input]:group-hover:!border-keylime [&_input]:transition-none [&_label]:text-keylime [&_label]:text-sm [&_label]:!text-keylime [&_label]:hover:!text-keylime [&_label]:group-hover:!text-keylime [&_label]:transition-none"
                                        />
                                        <Checkbox
                                            id="photorealistic"
                                            label="Photorealistic"
                                            checked={true}
                                            onChange={() => { }}
                                            labelPosition="left"
                                            className="[&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime [&_input]:h-4 [&_input]:w-4 [&_input]:sm:h-[18px] [&_input]:sm:w-[18px] [&_input]:!border-keylime [&_input]:hover:!border-keylime [&_input]:group-hover:!border-keylime [&_input]:transition-none [&_label]:text-keylime [&_label]:text-sm [&_label]:!text-keylime [&_label]:hover:!text-keylime [&_label]:group-hover:!text-keylime [&_label]:transition-none"
                                        />
                                        <Checkbox
                                            id="portrait"
                                            label="Portrait"
                                            checked={true}
                                            onChange={() => { }}
                                            labelPosition="left"
                                            className="[&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime [&_input]:h-4 [&_input]:w-4 [&_input]:sm:h-[18px] [&_input]:sm:w-[18px] [&_input]:!border-keylime [&_input]:hover:!border-keylime [&_input]:group-hover:!border-keylime [&_input]:transition-none [&_label]:text-keylime [&_label]:text-sm [&_label]:!text-keylime [&_label]:hover:!text-keylime [&_label]:group-hover:!text-keylime [&_label]:transition-none"
                                        />
                                        <Checkbox
                                            id="minimalist"
                                            label="Minimalist"
                                            checked={true}
                                            onChange={() => { }}
                                            labelPosition="left"
                                            className="[&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime [&_input]:h-4 [&_input]:w-4 [&_input]:sm:h-[18px] [&_input]:sm:w-[18px] [&_input]:!border-keylime [&_input]:hover:!border-keylime [&_input]:group-hover:!border-keylime [&_input]:transition-none [&_label]:text-keylime [&_label]:text-sm [&_label]:!text-keylime [&_label]:hover:!text-keylime [&_label]:group-hover:!text-keylime [&_label]:transition-none"
                                        />
                                    </div>

                                    <p className="text-keylime text-xs sm:text-sm md:text-base leading-relaxed mt-4 sm:mt-6 w-full text-justify">
                                        Enter a description of the content you&apos;re
                                        <br /> looking for. Be as precise as you like and
                                        <br /> refine your search
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="group">
                        {/* Desktop HITBOX - Top Right (License) */}
                        <div
                            className={styles.hitboxLicense}
                            onMouseEnter={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
                                    setActiveSection('license');
                                }
                            }}
                            onMouseLeave={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                                    setActiveSection(null);
                                }
                            }}
                            onClick={() => handleSectionClick('license')}
                        ></div>
                        <div
                            className={`${styles.licenseLabel} ${activeSection === 'license' ? styles.labelActive : 'z-10'}`}
                            onClick={() => {
                                handleSectionClick('license');
                            }}
                            onMouseEnter={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
                                    setActiveSection('license');
                                }
                            }}
                            onMouseLeave={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                                    setActiveSection(null);
                                }
                            }}
                        >
                            <p className="text-keylime font-normal font-subheader text-xs sm:text-base lg:text-lg xl:text-xl leading-tight">
                                CHOOSE YOUR LICENSE TYPE°
                            </p>
                        </div>

                        <div
                            className={`${styles.licenseContent} ${activeSection === 'license' ? styles.isActive : ''} lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto lg:group-hover:z-20`}
                            onClick={() => handleSectionClick('license')}
                        >
                            <div className="flex flex-col sm:flex-row items-start gap-0 p-4 sm:p-0">
                                <div className="flex flex-col gap-3 sm:gap-4 flex-1 self-start ml-0 sm:ml-6 md:ml-8 lg:ml-10 xl:ml-12">
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-5 sm:gap-y-3 w-full items-start">
                                        {/* Row 1: Editorial & Personal */}
                                        <button className="px-4 py-2 sm:px-5 sm:py-2.5 border border-keylime rounded-full text-keylime text-xs sm:text-sm flex justify-between items-center gap-3 min-w-0 w-full max-w-[160px] sm:max-w-[180px]">
                                            <span className="font-semibold whitespace-nowrap">Editorial</span>
                                            <span className="whitespace-nowrap">$350</span>
                                        </button>
                                        <button className="px-4 py-2 sm:px-5 sm:py-2.5 border border-keylime rounded-full text-keylime text-xs sm:text-sm flex justify-between items-center gap-3 min-w-0 w-full max-w-[150px] sm:max-w-[165px]">
                                            <span className="font-semibold whitespace-nowrap">Personal</span>
                                            <span className="whitespace-nowrap">$35</span>
                                        </button>

                                        {/* Row 2: Non-Exclusive Commercial (spans 2 cols) */}
                                        <button className="px-4 py-2 sm:px-5 sm:py-2.5 border border-keylime rounded-full text-keylime text-xs sm:text-sm col-span-2 flex justify-between items-center gap-4 w-full max-w-[320px] sm:max-w-[360px]">
                                            <span className="font-semibold whitespace-nowrap">Non-Exclusive Commercial</span>
                                            <span className="whitespace-nowrap">$2,500</span>
                                        </button>

                                        <button className=" py-1 border border-keylime rounded-full text-keylime text-sm flex flex-col items-center justify-center gap-1 max-w-[150px]">
                                            <span className="font-semibold whitespace-nowrap text-sm">
                                                Licensing
                                            </span>
                                            <span className="text-[12px] leading-tight">

                                                upon request
                                            </span>
                                        </button>

                                        <button className=" py-1 border border-keylime rounded-full text-keylime text-sm flex flex-col items-center justify-center gap-1  max-w-[150px]">
                                            <span className="font-semibold whitespace-nowrap text-sm">
                                                Assignment
                                            </span>
                                            <span className="text-[12px] leading-tight">
                                                upon request
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                <div className="flex-shrink-0 w-full sm:w-[32%] md:w-[28%] lg:w-[26%] xl:w-[24%] relative sm:ml-4 md:ml-6 lg:ml-8 xl:ml-10 mt-4 sm:mt-0">
                                    <div className="relative w-full aspect-[4/5] rounded-md overflow-hidden">
                                        <Image
                                            src="/img/landing-page/choose-license.png"
                                            alt="Choose license example"
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="group">
                        {/* Desktop HITBOX - Bottom Right (Assignment) */}
                        <div
                            className={styles.hitboxAssignment}
                            onMouseEnter={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
                                    setActiveSection('assignment');
                                }
                            }}
                            onMouseLeave={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                                    setActiveSection(null);
                                }
                            }}
                            onClick={() => handleSectionClick('assignment')}
                        ></div>
                        <div
                            className={`${styles.assignmentLabel} ${activeSection === 'assignment' ? styles.labelActive : 'z-10'}`}
                            onClick={() => {
                                handleSectionClick('assignment');
                            }}
                            onMouseEnter={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
                                    setActiveSection('assignment');
                                }
                            }}
                            onMouseLeave={() => {
                                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                                    setActiveSection(null);
                                }
                            }}
                        >
                            <p className="text-keylime font-normal font-subheader text-xs sm:text-base lg:text-lg xl:text-xl leading-tight">
                                ASSIGNMENT WORK°
                            </p>
                        </div>

                        <div
                            className={`${styles.assignmentContent} ${activeSection === 'assignment' ? styles.isActive : ''} lg:group-hover:opacity-100 lg:group-hover:pointer-events-auto lg:group-hover:z-20`}
                            onClick={() => handleSectionClick('assignment')}
                        >
                            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 md:gap-6 lg:gap-8 xl:gap-10 p-4 sm:p-0">
                                <div className="flex flex-col gap-4 sm:gap-5 flex-1 mt-4 sm:mt-6">
                                    <p className="text-keylime text-xs sm:text-sm md:text-base leading-relaxed w-full text-justify">
                                        See a style you love that&apos;s perfect for your project? Or perhaps you want some custom art from you favorite artist? No problem! We&apos;re all about clarity to creation and collaboration.
                                    </p>
                                </div>

                                <div className="flex-shrink-0 w-full sm:w-[32%] md:w-[28%] lg:w-[26%] xl:w-[24%] relative mt-4 sm:mt-8">
                                    <div className="relative w-full aspect-[4/5] rounded-md overflow-hidden">
                                        <Image
                                            src="/img/landing-page/ai-producer.jpg"
                                            alt="Assignment work example"
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}