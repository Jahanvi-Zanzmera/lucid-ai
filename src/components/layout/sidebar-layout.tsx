"use client";

import DynamicSidebar from "@/components/navigation/sidebar/sidebar";
import MobileSidebar from "@/components/navigation/sidebar/MobileSidebar";

interface SidebarLayoutProps {
    children: React.ReactNode;
    className?: string;
}

export default function SidebarLayout({ children, className = "" }: SidebarLayoutProps) {
    return (
        <div className={`min-h-screen bg-paper ${className}`}>
            <div className="flex min-h-screen">
                {/* Desktop Sidebar */}
                <div className="hidden lg:block">
                    <DynamicSidebar />
                </div>

                {/* Mobile Sidebar */}
                <div className="lg:hidden">
                    <MobileSidebar />
                </div>

                {/* Main Content */}
                <main className="flex-1 min-h-screen">
                    {children}
                </main>
            </div>
        </div>
    );
}
