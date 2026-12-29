"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Compass } from "./index";
import React from 'react';

interface MobileViewProps {
    rotation: number;
}

export default function MobileView({ rotation }: MobileViewProps) {
    return (
        <div className="block md:hidden flex flex-col space-y-16 pb-20 pt-12 px-6 relative z-10 w-full">
            {/* Mobile Header: Title + Icon + Border */}
            <div className="flex flex-col w-full">
                <div className="flex justify-between items-center w-full px-2 mb-4">
                    <h2 className="text-keylime text-4xl font-medium leading-none tracking-tighter" style={{ fontFamily: 'var(--font-heading)' }}>
                        HOW IT<br />WORKS
                    </h2>
                    <div className="w-16 h-16 relative">
                        {/* Miniature Compass for Header */}
                        <Compass ref={null} rotation={rotation} className="!w-full !h-full !absolute !inset-0 !transform-none !left-0 !top-0" />
                    </div>
                </div>
                <div className="w-full border-b-[1px] border-dashed border-keylime opacity-80"></div>
            </div>

            {/* Search Section Mobile */}
            <div className="border-b-[1px] border-dashed border-keylime opacity-80 pb-10">
                <p className="text-keylime font-subheader uppercase text-xl mb-6">
                    search for artwork°
                </p>
                <div className="bg-transparent text-keylime pl-2">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-4 mb-8">
                        <Checkbox
                            id="m-cinematic"
                            label="Cinematic"
                            checked={true}
                            onChange={() => { }}
                            className="[&_label]:text-keylime [&_label]:text-sm [&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime"
                        />
                        <Checkbox
                            id="m-photorealistic"
                            label="Photorealistic"
                            checked={true}
                            onChange={() => { }}
                            className="[&_label]:text-keylime [&_label]:text-sm [&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime"
                        />
                        <Checkbox
                            id="m-portrait"
                            label="Portrait"
                            checked={true}
                            onChange={() => { }}
                            className="[&_label]:text-keylime [&_label]:text-sm [&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime"
                        />
                        <Checkbox
                            id="m-minimalist"
                            label="Minimalist"
                            checked={true}
                            onChange={() => { }}
                            className="[&_label]:text-keylime [&_label]:text-sm [&>div]:gap-2 [&_input]:border-keylime [&_input]:checked:bg-keylime"
                        />
                    </div>
                    <p className="text-sm leading-relaxed text-justify">
                        Enter a description of the content you&apos;re looking for. Be as precise as you like and refine your search.
                    </p>
                </div>
            </div>

            {/* License Section Mobile */}
            <div className="border-b-[1px] border-dashed border-keylime opacity-80 pb-10">
                <p className="text-keylime font-subheader uppercase text-xl mb-6 text-left">
                    CHOOSE YOUR LICENSE TYPE°
                </p>
                <div className="flex flex-col gap-4 items-start pl-2">
                    <div className="grid grid-cols-2 gap-x-3 gap-y-3 w-full items-start">
                        {/* Row 1: Editorial & Personal */}
                        <button className="px-3 py-2.5 border border-keylime rounded-full text-keylime text-xs flex justify-between items-center gap-2 bg-transparent w-full">
                            <span className="font-semibold">Editorial</span>
                            <span>$350</span>
                        </button>
                        <button className="px-3 py-2.5 border border-keylime rounded-full text-keylime text-xs flex justify-between items-center gap-2 bg-transparent w-full">
                            <span className="font-semibold">Personal</span>
                            <span>$35</span>
                        </button>

                        {/* Row 2: Non-Exclusive Commercial */}
                        <button className="px-3 py-2.5 border border-keylime rounded-full text-keylime text-xs col-span-2 flex justify-between items-center gap-3 bg-transparent w-full">
                            <span className="font-semibold">Non-Exclusive Commercial</span>
                            <span>$2,500</span>
                        </button>

                        {/* Row 3: Licensing & Assignment with stacked text */}
                        <button className="px-3 py-2 border border-keylime rounded-full text-keylime text-xs flex flex-col items-center justify-center gap-1 bg-transparent w-full">
                            <span className="font-semibold">Licensing</span>
                            <span className="flex flex-col text-[8px] leading-[1.1] items-center">
                                <span>upon</span>
                                <span>request</span>
                            </span>
                        </button>
                        <button className="px-3 py-2 border border-keylime rounded-full text-keylime text-xs flex flex-col items-center justify-center gap-1 bg-transparent w-full">
                            <span className="font-semibold">Assignment</span>
                            <span className="flex flex-col text-[8px] leading-[1.1] items-center">
                                <span>upon</span>
                                <span>request</span>
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Assignment Section Mobile */}
            <div className="pb-10">
                <p className="text-keylime font-subheader uppercase text-xl mb-6">
                    ASSIGNMENT WORK°
                </p>
                <p className="text-keylime text-sm leading-relaxed text-justify pl-2">
                    See a style you love that&apos;s perfect for your project? Or perhaps you want some custom art from you favorite artist? No problem! We&apos;re all about clarity to creation and collaboration.
                    <br /><br />
                    Contact our Lucid Art Intelligence Producers to get started on seeing your vision come to life.
                </p>
            </div>
        </div>
    );
}
