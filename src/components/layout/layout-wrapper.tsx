"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AppLayout from "./app-layout";

interface LayoutWrapperProps {
    children: ReactNode;
}

// List of routes where header and footer should be hidden
const routesWithoutHeaderFooter = [
    "/signin",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/verify-otp",
    "/signup-artist",
    "/admin",
    "/hero-animation"
];

// List of routes where only footer should be hidden
const routesWithoutFooter = [
    "/explore-art",
];

// List of routes where only header should be hidden
const routesWithoutHeader: string[] = [
    "/about-us"
];

/**
 * LayoutWrapper component
 * Conditionally renders the AppLayout with or without header/footer based on the current route
 */
export default function LayoutWrapper({ children }: LayoutWrapperProps) {
    const pathname = usePathname();
    const [isAuthRoute, setIsAuthRoute] = useState(false);
    const [shouldHideFooter, setShouldHideFooter] = useState(false);
    const [shouldHideHeader, setShouldHideHeader] = useState(false);

    useEffect(() => {
        // Check if current path is in the routes without header/footer list
        const shouldHideHeaderFooter = routesWithoutHeaderFooter.some(route => pathname === route || pathname.startsWith(`${route}/`));
        setIsAuthRoute(shouldHideHeaderFooter);

        // Check if current path is in the routes without footer only list
        const hideFooter = routesWithoutFooter.some(route => pathname === route || pathname.startsWith(`${route}/`));
        setShouldHideFooter(hideFooter);

        const hideHeader = routesWithoutHeader.some(route => pathname === route || pathname.startsWith(`${route}/`));
        setShouldHideHeader(hideHeader);
    }, [pathname]);

    return (
        <AppLayout
            showHeader={!isAuthRoute && !shouldHideHeader}
            showFooter={!isAuthRoute && !shouldHideFooter}
            className={isAuthRoute ? "admin-layout" : ""}
        >
            {children}
        </AppLayout>
    );
}
