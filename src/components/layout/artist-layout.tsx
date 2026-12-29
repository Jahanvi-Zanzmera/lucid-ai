"use client";

import { ReactNode } from "react";
import Sidebar from "@/components/navigation/sidebar/sidebar";
import { usePathname } from "next/navigation";

interface ArtistLayoutProps {
    children: ReactNode;
    showSidebar?: boolean;
}

export default function ArtistLayout({
    children,
    showSidebar = true
}: ArtistLayoutProps) {
    const pathname = usePathname();

    // Check if we're on the artwork details page
    const isArtworkDetailsPage = pathname.includes('/artwork/');

    return (
        <div className="flex min-h-[calc(100vh-7rem)]">
            {showSidebar && !isArtworkDetailsPage && (
                <div className="hidden lg:block">
                    <Sidebar />
                </div>
            )}

            <div className={`flex-1 ${!isArtworkDetailsPage ? 'max-w-7xl mx-auto' : 'w-full'}`}>
                {children}
            </div>
        </div>
    );
}

