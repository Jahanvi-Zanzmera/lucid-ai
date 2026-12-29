"use client";

import { ReactNode, Suspense, useLayoutEffect, useState, useRef } from "react";
import Header from "@/components/navigation/header/header";
import Footer from "@/components/navigation/footer/footer";
import Loader from "@/components/ui/loader";
import { LuciButton } from "@/components/composed/luci";

interface AppLayoutProps {
    children: ReactNode;
    showHeader?: boolean;
    showFooter?: boolean;
    className?: string;
}

export default function AppLayout({
    children,
    showHeader = true,
    showFooter = true,
    className = ""
}: AppLayoutProps) {
    // Check if this is an auth or admin layout based on className
    const isAuthLayout = className.includes('auth-layout');
    const isAdminLayout = className.includes('admin-layout');
    
    const [headerHeight, setHeaderHeight] = useState(80); // Default height to prevent flash
    const headerRef = useRef<HTMLElement>(null);

    // Measure header height dynamically using useLayoutEffect for immediate measurement
    useLayoutEffect(() => {
        if (!showHeader) return;
        
        const updateHeaderHeight = () => {
            // Query the header element directly
            const headerElement = document.querySelector('header');
            if (headerElement) {
                const height = headerElement.offsetHeight;
                console.log('Header height measured:', height);
                setHeaderHeight(height);
            }
        };

        // Initial measurement
        updateHeaderHeight();
        
        // Also measure again after a short delay to catch any late renders
        const fallbackTimer = setTimeout(updateHeaderHeight, 100);

        // Update on resize
        window.addEventListener('resize', updateHeaderHeight);
        
        // Use ResizeObserver for more accurate tracking
        const resizeObserver = new ResizeObserver(updateHeaderHeight);
        const headerElement = document.querySelector('header');
        if (headerElement) {
            resizeObserver.observe(headerElement);
        }

        return () => {
            clearTimeout(fallbackTimer);
            window.removeEventListener('resize', updateHeaderHeight);
            resizeObserver.disconnect();
        };
    }, [showHeader]);

    // Use different styling for auth and admin pages
    const wrapperClass = `min-h-screen flex flex-col ${isAuthLayout || isAdminLayout ? 'bg-paper' : ''} ${className}`;

    return (
        <div className={wrapperClass}>
            {showHeader && <Header />}
            {/* Spacer to push content below fixed header */}
            {showHeader && (
                <div 
                    style={{ height: `${headerHeight}px`, flexShrink: 0 }} 
                    aria-hidden="true"
                    data-header-spacer="true"
                />
            )}
            <main className="flex-1">
                <Suspense
                    fallback={
                        <div className="flex justify-center items-center h-screen">
                            <Loader size="lg"  />
                        </div>
                    }
                >
                    {children}
                </Suspense>
            </main>
            {showFooter && <Footer />}
            {/* Luci AI Assistant - Show on all pages except auth/admin */}
            {!isAuthLayout && !isAdminLayout && <LuciButton />}
        </div>
    );
}