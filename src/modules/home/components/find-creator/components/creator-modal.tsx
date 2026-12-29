/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect } from "react";

import Link from "next/link";
import { CreatorItem } from "../types";

interface CreatorModalProps {
    artist: CreatorItem;
    onClose: () => void;
}

export function CreatorModal({ artist, onClose }: CreatorModalProps) {
    // Disable body scroll when modal is open
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, []);
    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-3 md:p-4"
            onClick={onClose}
        >
            <div
                className="absolute inset-0 bg-overlay-dark"
                style={{ backgroundColor: "rgba(0, 16, 50, 0.74)" }}
            />

            <div
                className="relative z-10 w-full max-w-4xl max-h-[95vh] md:max-h-[90vh] overflow-y-auto border-2 border-tangerine rounded-sm md:rounded-none"
                style={{ backgroundColor: "#FFFBF8D6" }}
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 z-20 text-tangerine hover:text-tangerine/80 active:text-tangerine/60 transition-colors p-1 md:p-0"
                    aria-label="Close popup"
                >
                    <svg
                        width="20"
                        height="20"
                        className="sm:w-6 sm:h-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="flex flex-col md:flex-row p-4 sm:p-5 md:p-6 gap-4 md:gap-6">
                    <div className="relative w-full md:w-auto h-auto flex-shrink-0 flex items-center justify-center">
                        <img
                            src={artist.src}
                            alt={artist.artist}

                            className="w-auto h-auto max-w-full md:max-w-[400px] max-h-[400px] md:max-h-[60vh] object-contain shadow-sm"
                        />
                    </div>

                    <div className="w-full md:flex-1 flex flex-col justify-between gap-4 md:gap-6">
                        <div>
                            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-medium text-night-sky mb-2 sm:mb-3 uppercase tracking-tight">
                                {artist.artist}
                            </h2>
                            <p className="text-tangerine font-subheader text-base sm:text-lg md:text-xl mb-4 sm:mb-5 md:mb-6 uppercase">
                                {artist.location}°
                            </p>
                            <p className=" text-night-sky text-justify text-sm sm:text-base md:text-lg leading-relaxed mb-4 sm:mb-5 md:mb-6">
                                {artist.biography}
                            </p>
                        </div>

                        <Link
                            href={`/artist/profile/${artist.artistId}`}
                            className="text-tangerine text-base sm:text-lg underline font-medium hover:text-tangerine/80 active:text-tangerine/60 transition-colors self-start"
                        >
                            {artist.artist.split(' ')[0]}&apos;s Profile
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

