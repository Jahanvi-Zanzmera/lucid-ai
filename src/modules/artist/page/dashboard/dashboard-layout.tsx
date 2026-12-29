"use client";

import { useState, useEffect } from "react";
import DashboardShell from "@/components/layout/dashboard-shell";
import RefineSidebar, { type FilterValues } from "@/components/navigation/sidebar/RefineSidebar";
import SearchBar from "@/components/navigation/search/search-bar";
import Image from "next/image";

interface DashboardLayoutProps {
    children: React.ReactNode;
    onSearch?: (query: string) => void;
    onFilterChange?: (filters: FilterValues) => void;
    onFilterTypeChange?: (type: string) => void;
    searchValue?: string;
    sidebarResetKey?: number;
    currentFilters?: FilterValues;
    categories?: string[];
    onRemoveCategory?: (index: number) => void;
}

export default function DashboardLayout({ children, onSearch, onFilterChange, onFilterTypeChange, searchValue = "", sidebarResetKey = 0, currentFilters, categories = [], onRemoveCategory }: DashboardLayoutProps) {
    // Initialize sidebar state based on screen size (open on desktop, closed on mobile)
    const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.innerWidth >= 1024;
        }
        return true; // Default to open for SSR
    });



    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    return (
        <>
            {/* Mobile overlay backdrop - starts below header */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-x-0 bottom-0 bg-black/50 z-[60] lg:hidden
                               top-0"
                    onClick={toggleSidebar}
                    aria-label="Close sidebar"
                />
            )}

            {/* Mobile Sidebar - Fixed overlay outside of DashboardShell to escape stacking context */}
            <div
                className={`
                    fixed left-0 z-[99] lg:hidden
                    top-0
                    bottom-0
                    transition-transform duration-300 ease-in-out
                    w-[284px]
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                <div className="h-full bg-paper border-r border-night-sky">
                    <RefineSidebar
                        key={`mobile-${sidebarResetKey}`}
                        onFilterChange={onFilterChange}
                        onClose={toggleSidebar}
                        initialFilters={currentFilters}
                        resetKey={sidebarResetKey}
                        isOpen={isSidebarOpen}
                    />
                </div>
            </div>

            <DashboardShell
                sidebar={
                    /* Desktop Sidebar - passed to Shell layout */
                    <div
                        className={`
                            hidden lg:block
                            transition-all duration-500 ease-in-out
                            ${isSidebarOpen ? 'w-[284px]' : 'w-0'}
                        `}
                    >
                        <div className="w-[284px] h-full">
                            <RefineSidebar
                                key={`desktop-${sidebarResetKey}`}
                                onFilterChange={onFilterChange}
                                onClose={toggleSidebar}
                                initialFilters={currentFilters}
                                resetKey={sidebarResetKey}
                                isOpen={isSidebarOpen}
                            />
                        </div>
                    </div>
                }
                topBar={
                    <div className="w-full relative z-50 bg-paper">
                        <SearchBar
                            key={`search-${sidebarResetKey}`}
                            onSearch={onSearch}
                            onFilterTypeChange={onFilterTypeChange}
                            defaultValue={searchValue}
                            categories={categories}
                            onRemoveCategory={onRemoveCategory}
                            addonBefore={
                                <div
                                    className={`
                                        bg-night-sky text-paper flex flex-col justify-center border-paper overflow-hidden h-full
                                        transition-all duration-500 ease-in-out
                                        ${isSidebarOpen
                                            ? 'w-[60px] sm:w-[140px] px-0 sm:px-4 lg:w-0 lg:min-w-0 lg:px-0 lg:opacity-0'
                                            : 'w-[60px] sm:w-[140px] px-0 sm:px-4 lg:w-[284px] lg:min-w-[284px] lg:px-6 lg:opacity-100'}
                                    `}
                                >
                                    <div className="flex items-center justify-center sm:justify-between h-[56px] md:h-[64px] w-full">
                                        <h2
                                            onClick={toggleSidebar}
                                            className="hidden sm:block tracking-[0.2em] text-keylime text-sm sm:text-base font-subheader whitespace-nowrap cursor-pointer"
                                            aria-label={isSidebarOpen ? "Hide sidebar" : "Show sidebar"}
                                        >
                                            REFINE
                                        </h2>
                                        <button onClick={toggleSidebar} aria-label={isSidebarOpen ? "Hide sidebar" : "Show sidebar"}>
                                            <Image
                                                src="/icon/down_light_icon.svg"
                                                alt="show sidebar"
                                                width={18}
                                                height={15}
                                                className={`transition-transform duration-300 ${isSidebarOpen ? 'rotate-180' : ''}`}
                                            />
                                        </button>
                                    </div>
                                </div>
                            }
                        />
                    </div>
                }
            >
                {children}
            </DashboardShell>
        </>
    );
}
