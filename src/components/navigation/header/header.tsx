/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useAuth } from "@/store/providers/auth-provider";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/use-notifications";
import NotificationDropdown from "./notification-dropdown";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./header.module.css";

// Array of page URLs that should have bg-tangerine background in header
const PAGES_WITH_TANGERINE_BG = [
    "/explore-art",
    "/buyer/dashboard",
    "/artist/dashboard",
    "/buyer/artwork",
    "/artist/artwork",
    "/find-creator",
    // Add more page URLs here as needed
];

interface HeaderProps {
    transparent?: boolean;
}

export default function Header({ transparent = false }: HeaderProps) {
    const { isAuthenticated, currentUser, logout } = useAuth();
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const isOnboarding = pathname?.startsWith("/artist/onboarding");
    const shouldShowTangerineBg = PAGES_WITH_TANGERINE_BG.some(
        (url) => pathname === url || pathname?.startsWith(`${url}/`)
    );

    // Check if this is an auth or admin page (no background image)
    const isAuthPage = pathname?.startsWith("/signin") ||
        pathname?.startsWith("/signup") ||
        pathname?.startsWith("/forgot-password") ||
        pathname?.startsWith("/reset-password") ||
        pathname?.startsWith("/verify-otp") ||
        pathname?.startsWith("/signup-artist");
    const isAdminPage = pathname?.startsWith("/admin");
    const shouldShowBackground = !isAuthPage && !isAdminPage;

    const { data: notificationsData, isLoading: notificationsLoading } = useNotifications(
        isAuthenticated ? { limit: 5 } : undefined,
        isAuthenticated
    );
    const unreadCount = notificationsData?.unreadCount || 0;

    const [notificationPopoverOpen, setNotificationPopoverOpen] = useState(false);
    
    // Scroll detection state
    const [isHeaderVisible, setIsHeaderVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    // Track when component has mounted on client to prevent hydration mismatch
    useEffect(() => {
        setMounted(true);
    }, []);

    // Scroll detection effect
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            
            // Show header if at the top of the page
            if (currentScrollY < 10) {
                setIsHeaderVisible(true);
            } 
            // Show header when scrolling up
            else if (currentScrollY < lastScrollY) {
                setIsHeaderVisible(true);
            } 
            // Hide header when scrolling down (but only if scrolled past header height)
            else if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setIsHeaderVisible(false);
            }
            
            setLastScrollY(currentScrollY);
        };

        // Add scroll listener
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [lastScrollY]);

    // Close notification popover when pathname changes
    useEffect(() => {
        setNotificationPopoverOpen(false);
    }, [pathname]);

    const handleLogoutClick = (e: React.MouseEvent) => {
        e.preventDefault();
        logout();
        localStorage.clear();
        router.push("/signin");
    };

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        if (href === "/artist/profile" || href === "/buyer/profile")
            return pathname?.startsWith("/artist/profile") || pathname?.startsWith("/buyer/profile");
        return pathname?.startsWith(href);
    };

    const getLinkClasses = (href: string) => {
        const active = isActive(href);
        return `${styles.navLink} ${active ? styles.active : styles.inactive}`;
    };

    // mobile/tablet state for hamburger menu
    const [mobileOpen, setMobileOpen] = useState(false);

    // Determine background color class
    const getHeaderClasses = () => {
        const classes = [styles.header];

        // Add hidden class when header should be hidden
        if (!isHeaderVisible) {
            classes.push(styles.hidden);
        }

        // If transparent prop is true, use transparent style
        if (transparent) {
            classes.push(styles.transparent);
            return classes.join(' ');
        }

        if (shouldShowBackground && !shouldShowTangerineBg) {
            classes.push(styles.withBackground);
        }

        if (shouldShowTangerineBg) {
            classes.push(styles.bgTangerine);
        } else {
            classes.push(styles.bgNightSky);
        }

        return classes.join(' ');
    };

    return (
        <header className={getHeaderClasses()}>
            <div className={styles.headerInner}>
                <div className={styles.logoContainer}>
                    <Link href="/" className={styles.logoLink} aria-label="Lucid home">
                        <img
                            src="/logo/main-logo.svg"
                            alt="Lucid logo"
                            className={styles.logoImage}
                        />
                    </Link>
                </div>

                <div className={styles.spacer} />

                {/* Desktop nav (unchanged), visible on lg and up */}
                <nav className={styles.desktopNav}>
                    {mounted && isAuthenticated && (
                        <Link className={getLinkClasses("/cart")} href="/cart">
                            ART CART
                        </Link>
                    )}

                    <Link className={getLinkClasses("/explore-art")} href="/explore-art">
                        EXPLORE ART
                    </Link>

                    <Link className={getLinkClasses("/find-creator")} href="/find-creator">
                        FIND CREATORS
                    </Link>

                    {isOnboarding ? (
                        <button
                            onClick={handleLogoutClick}
                            className={styles.logoutButton}
                        >
                            LOG OUT
                        </button>
                    ) : mounted && isAuthenticated ? (
                        <div className={styles.profileSection}>
                            {/* Bell - Desktop: Popover, Mobile: Link to notifications page */}
                            <div className="hidden lg:block">
                                <Popover open={notificationPopoverOpen} onOpenChange={setNotificationPopoverOpen}>
                                    <PopoverTrigger asChild>
                                        <button className={styles.bellButton} aria-label="Notifications">
                                            <Bell className={styles.bellIcon} />
                                            {unreadCount > 0 && (
                                                <Badge
                                                    variant="destructive"
                                                    className={styles.notificationBadge}
                                                >
                                                    {unreadCount > 99 ? "99+" : unreadCount}
                                                </Badge>
                                            )}
                                        </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-80 p-0 z-[60]" align="end">
                                        {notificationsLoading ? (
                                            <div className="p-8 text-center text-muted-foreground">
                                                <p className="text-sm">Loading notifications...</p>
                                            </div>
                                        ) : (
                                            <NotificationDropdown
                                                notifications={notificationsData?.notifications || []}
                                                unreadCount={unreadCount}
                                            />
                                        )}
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* Mobile: Direct link to notifications page */}
                            <Link 
                                href={
                                    currentUser?.role === "artist"
                                        ? "/artist/profile/notifications"
                                        : "/buyer/profile/notifications"
                                }
                                className={`lg:hidden ${styles.bellButton}`}
                                aria-label="Notifications"
                            >
                                <Bell className={styles.bellIcon} />
                                {unreadCount > 0 && (
                                    <Badge
                                        variant="destructive"
                                        className={styles.notificationBadge}
                                    >
                                        {unreadCount > 99 ? "99+" : unreadCount}
                                    </Badge>
                                )}
                            </Link>

                            <Link
                                className={getLinkClasses("/artist/profile")}
                                href={
                                    currentUser?.role === "artist"
                                        ? "/artist/profile"
                                        : "/buyer/profile"
                                }
                            >
                                PROFILE
                            </Link>
                        </div>
                    ) : (
                        <Link className={getLinkClasses("/signin")} href="/signin">
                            LOG IN
                        </Link>
                    )}
                </nav>

                {/* Mobile/Tablet: hamburger */}
                <div className={styles.mobileMenuToggle}>
                    <button
                        type="button"
                        aria-label={mobileOpen ? "Close menu" : "Open menu"}
                        onClick={() => setMobileOpen((o) => !o)}
                        className={styles.mobileMenuToggle}
                    >
                        {mobileOpen ? <X className={styles.menuIcon} /> : <Menu className={styles.menuIcon} />}
                    </button>
                </div>
            </div>

            {/* Mobile/Tablet menu panel with smooth slide animation */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        {/* Backdrop overlay */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            onClick={() => setMobileOpen(false)}
                            className={styles.mobileBackdrop}
                        />

                        {/* Slide-in menu panel */}
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{
                                type: "spring",
                                damping: 25,
                                stiffness: 200,
                                mass: 0.5,
                            }}
                            className={styles.mobilePanel}
                        >
                            <div className={styles.mobilePanelInner}>
                                {/* Header with close button */}
                                <div className={styles.mobileHeader}>
                                    <h2 className={styles.mobileTitle}>Menu</h2>
                                    <button
                                        type="button"
                                        aria-label="Close menu"
                                        onClick={() => setMobileOpen(false)}
                                        className={styles.mobileCloseButton}
                                    >
                                        <X className={styles.menuIcon} />
                                    </button>
                                </div>

                                {/* Navigation links */}
                                <nav className={styles.mobileNav}>
                                    <div className={styles.mobileNavLinks}>
                                        {mounted && isAuthenticated && (
                                            <motion.div
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.1, duration: 0.3 }}
                                                className={styles.mobileNavItem}
                                            >
                                                <Link
                                                    className={getLinkClasses("/cart")}
                                                    href="/cart"
                                                    onClick={() => setMobileOpen(false)}
                                                >
                                                    ART CART
                                                </Link>
                                            </motion.div>
                                        )}

                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.15, duration: 0.3 }}
                                            className={styles.mobileNavItem}
                                        >
                                            <Link
                                                className={getLinkClasses("/explore-art")}
                                                href="/explore-art"
                                                onClick={() => setMobileOpen(false)}
                                            >
                                                EXPLORE ART
                                            </Link>
                                        </motion.div>

                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.2, duration: 0.3 }}
                                            className={styles.mobileNavItem}
                                        >
                                            <Link
                                                className={getLinkClasses("/find-creator")}
                                                href="/find-creator"
                                                onClick={() => setMobileOpen(false)}
                                            >
                                                FIND CREATORS
                                            </Link>
                                        </motion.div>

                                        {isOnboarding ? (
                                            <motion.div
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.25, duration: 0.3 }}
                                                className={styles.mobileNavItem}
                                            >
                                                <button
                                                    onClick={(e) => {
                                                        handleLogoutClick(e);
                                                        setMobileOpen(false);
                                                    }}
                                                    className={styles.logoutButton}
                                                >
                                                    LOG OUT
                                                </button>
                                            </motion.div>
                                        ) : mounted && isAuthenticated ? (
                                            <motion.div
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.25, duration: 0.3 }}
                                                className={styles.mobileProfileSection}
                                            >
                                                {/* Notifications - clickable for mobile */}
                                                <Link 
                                                    href={
                                                        currentUser?.role === "artist"
                                                            ? "/artist/profile/notifications"
                                                            : "/buyer/profile/notifications"
                                                    }
                                                    onClick={() => setMobileOpen(false)}
                                                    className="relative cursor-pointer"
                                                    aria-label="View notifications"
                                                >
                                                    <Bell className={styles.bellIcon} />
                                                    {unreadCount > 0 && (
                                                        <Badge
                                                            variant="destructive"
                                                            className={styles.notificationBadge}
                                                        >
                                                            {unreadCount > 99 ? "99+" : unreadCount}
                                                        </Badge>
                                                    )}
                                                </Link>
                                                <Link
                                                    className={getLinkClasses("/artist/profile")}
                                                    href={currentUser?.role === "artist" ? "/artist/profile" : "/buyer/profile"}
                                                    onClick={() => setMobileOpen(false)}
                                                >
                                                    PROFILE
                                                </Link>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.25, duration: 0.3 }}
                                                className={styles.mobileNavItem}
                                            >
                                                <Link
                                                    className={getLinkClasses("/signin")}
                                                    href="/signin"
                                                    onClick={() => setMobileOpen(false)}
                                                >
                                                    LOG IN
                                                </Link>
                                            </motion.div>
                                        )}
                                    </div>
                                </nav>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </header>
    );
}
