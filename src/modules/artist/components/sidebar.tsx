"use client";

import Image from "next/image";

export type Tab = "OVERVIEW" | "FAVORITES" | "SALES HISTORY" | "ORDER HISTORY" | "INVOICES" | "EXPIRING DOWNLOADS" | "ACCOUNT INFO" | "LUCI AI";

export default function Sidebar({ className, active, onChange }: { className?: string; active: Tab; onChange: (t: Tab) => void }) {
    const tabs: Tab[] = ["OVERVIEW", "FAVORITES", "SALES HISTORY", "ORDER HISTORY", "INVOICES", "EXPIRING DOWNLOADS", "ACCOUNT INFO", "LUCI AI"];
    return (
        <aside className={`w-[285px] bg-night-sky text-paper h-screen sticky top-0 self-stretch relative ${className || ''}`}>
            {/* Fixed Header */}
            <div className="px-6 pt-6 bg-night-sky">
                {/* Night-sky dashed line at the top of the sidebar */}
                <div className="relative h-[2px] w-full mb-6">
                    <Image src="/icon/long_dashed_line_nightsky.svg" alt="divider" fill className="object-cover" priority />
                </div>
            </div>

            {/* Scrollable Content - Absolutely positioned to fill remaining space */}
            <div 
                className="absolute top-[44px] bottom-0 left-0 right-0 overflow-y-auto overscroll-contain touch-pan-y px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                data-lenis-prevent
            >
                <nav className="mt-2">
                    <ul className="space-y-8 pb-8">
                        {tabs.map((t) => (
                            <li key={t}>
                                <button
                                    type="button"
                                    onClick={() => onChange(t)}
                                    className={`w-full text-left tracking-[0.2em] font-subheader py-2 ${active === t ? "text-lavender" : "text-paper/85 hover:text-paper"}`}
                                >
                                    {t}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </aside>
    );
}

