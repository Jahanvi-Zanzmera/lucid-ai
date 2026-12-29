"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import {
    LayoutDashboard,
    Users,
    FileText,
    Image as ImageIcon,
    BarChart3,
    Search,
    Heart,
    ShoppingBag,
    User,
    Palette,
    TrendingUp,
    CheckCircle,
    X,
    LogOut,
    Shield,
    Bell,
    MessageCircle

} from "lucide-react";
import Image from "next/image";
//

type UserRole = "admin" | "buyer" | "artist";

interface SidebarSection {
    id: string;
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
    href?: string;
    children?: SidebarSection[];
}


const sidebarConfig: Record<UserRole, SidebarSection[]> = {
    admin: [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
            href: "/admin"
        },
        {
            id: "users",
            label: "User Management",
            icon: Users,
            children: [
                { id: "all-users", label: "All Users", href: "/admin/users" },
                { id: "buyers", label: "Buyers", href: "/admin/users/buyers" },
                { id: "artists", label: "Artists", href: "/admin/users/artists" },
            ]
        },
        {
            id: "licenses",
            label: "License Management",
            icon: Shield,
            children: [
                { id: "all-licenses", label: "All Licenses", href: "/admin/licenses" },
                // { id: "active-licenses", label: "Active Licenses", href: "/admin/licenses/active" },
                { id: "license-requests", label: "License Requests", href: "/admin/licenses/requests" },
                // { id: "revoked-licenses", label: "Revoked Licenses", href: "/admin/licenses/revoked" },
                // { id: "license-stats", label: "License Statistics", href: "/admin/licenses/stats" }
            ]
        },
        {
            id: "content",
            label: "Content Management",
            icon: ImageIcon,
            children: [
                { id: "artworks", label: "Artworks", href: "/admin/artworks" },
                { id: "review-queue", label: "Review Queue", href: "/admin/artworks/review-queue" },
                // { id: "categories", label: "Categories", href: "/admin/categories" },
                { id: "reports", label: "Reports", href: "/admin/reports" }
            ]
        },
        {
            id: "analytics",
            label: "Analytics",
            icon: BarChart3,
            href: "/admin/analytics"
        },
        {
            id: "chat-history",
            label: "Chat History",
            icon: MessageCircle,
            href: "/admin/chat-history"
        },
        {
            id: "notifications",
            label: "Notifications",
            icon: FileText,
            children: [
                { id: "email-templates", label: "Email Templates", href: "/admin/notifications/email-templates" },
                { id: "announcements", label: "System Announcements", href: "/admin/notifications/announcements" },
                { id: "notification-history", label: "Notification History", href: "/admin/notifications/history" },
            ]
        },
        // {
        //     id: "settings",
        //     label: "Settings",
        //     icon: Settings,
        //     href: "/admin/settings"
        // }
    ],
    buyer: [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
            href: "/buyer/dashboard"
        },
        {
            id: "browse",
            label: "Browse Art",
            icon: Search,
            href: "/browse"
        },
        {
            id: "favorites",
            label: "Favorites",
            icon: Heart,
            href: "/buyer/favorites"
        },
        {
            id: "purchases",
            label: "My Purchases",
            icon: ShoppingBag,
            children: [
                { id: "downloads", label: "Downloads", href: "/buyer/purchases/downloads" },
                { id: "licenses", label: "Licenses", href: "/buyer/purchases/licenses" }
            ]
        },
        {
            id: "notifications",
            label: "Notifications",
            icon: Bell,
            href: "/buyer/profile/notifications"
        },
        {
            id: "profile",
            label: "Profile",
            icon: User,
            href: "/buyer/profile"
        },
        {
            id: "become-artist",
            label: "Become Artist",
            icon: Palette,
            href: "/artist/onboarding"
        }
    ],
    artist: [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
            href: "/artist/dashboard"
        },
        {
            id: "artworks",
            label: "My Artworks",
            icon: ImageIcon,
            children: [
                { id: "all-artworks", label: "All Artworks", href: "/artist/artworks" },
                { id: "upload", label: "Upload New", href: "/artist/artworks/upload" },
                { id: "drafts", label: "Drafts", href: "/artist/artworks/drafts" }
            ]
        },
        {
            id: "sales",
            label: "Sales & Analytics",
            icon: TrendingUp,
            children: [
                { id: "sales-overview", label: "Sales Overview", href: "/artist/sales" },
                { id: "earnings", label: "Earnings", href: "/artist/earnings" },
                { id: "analytics", label: "Analytics", href: "/artist/analytics" }
            ]
        },
        {
            id: "notifications",
            label: "Notifications",
            icon: Bell,
            href: "/artist/profile/notifications"
        },
        {
            id: "profile",
            label: "Profile",
            icon: User,
            href: "/artist/profile"
        },
        {
            id: "application",
            label: "Application Status",
            icon: CheckCircle,
            href: "/artist/application-status"
        }
    ]
};

interface SidebarProps {
    className?: string;
    onClose?: () => void;
}

export default function Sidebar({ className = "", onClose }: SidebarProps) {
    const { currentUser, logout } = useAuth();
    const router = useRouter();
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

    const handleLogoutClick = (e: React.MouseEvent) => {
        e.preventDefault();
        logout();
        localStorage.clear();
        router.push("/signin");
        if (onClose) {
            onClose();
        }
    };

    // Determine user role
    const getUserRole = (): UserRole => {
        if (!currentUser) return "buyer"; // Default for unauthenticated users

        // Check localStorage for role
        if (typeof window !== "undefined") {
            const storedRole = localStorage.getItem("userRole");
            if (storedRole === "admin") return "admin";
            if (storedRole === "artist") return "artist";
        }

        // Fallback to currentUser role or default to buyer
        return (currentUser.role as UserRole) || "buyer";
    };

    const userRole = getUserRole();
    const sections = sidebarConfig[userRole];

    function toggleSection(id: string) {
        setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    const renderSection = (section: SidebarSection) => {
        const isOpen = openSections[section.id];
        const hasChildren = section.children && section.children.length > 0;
        const IconComponent = section.icon;

        return (
            <li key={section.id}>
                {hasChildren ? (
                    <button
                        type="button"
                        className="w-full flex items-center justify-between text-base text-paper hover:text-keylime transition-colors py-2"
                        onClick={() => toggleSection(section.id)}
                        aria-expanded={isOpen}
                        aria-controls={`${section.id}-panel`}
                    >
                        <div className="flex items-center space-x-3">
                            {IconComponent && (
                                <IconComponent className="w-5 h-5 opacity-80" />
                            )}
                            <span>{section.label}</span>
                        </div>
                        {isOpen ? (
                            <Image 
                                src="/icon/minus_icon.svg" 
                                alt="collapse" 
                                width={18} 
                                height={18}
                                style={{ width: "auto", height: "auto" }}
                            />
                        ) : (
                            <Image 
                                src="/icon/plus_icon.svg" 
                                alt="expand" 
                                width={18} 
                                height={18}
                                style={{ width: "auto", height: "auto" }}
                            />
                        )}
                    </button>
                ) : (
                    <Link
                        href={section.href || "#"}
                        className="w-full flex items-center space-x-3 text-base text-paper hover:text-keylime transition-colors py-2"
                        onClick={onClose}
                    >
                        {IconComponent && (
                            <IconComponent className="w-5 h-5 opacity-80" />
                        )}
                        <span>{section.label}</span>
                    </Link>
                )}

                {hasChildren && isOpen && (
                    <div id={`${section.id}-panel`} className="mt-2 ml-8">
                        <ul className="space-y-2">
                            {section.children!.map((child) => (
                                <li key={child.id}>
                                    <Link
                                        href={child.href || "#"}
                                        className="block text-sm text-paper/80 hover:text-keylime transition-colors py-1 pl-2"
                                        onClick={onClose}
                                    >
                                        {child.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <div className="mt-3 h-px w-full bg-paper/20" />
            </li>
        );
    };

    return (
        <aside className={`w-[285px] bg-night-sky text-paper h-full flex flex-col px-6 pt-6 pb-10 ${className}`}>
            <div className="flex items-center justify-between mb-6">
                <h2 className="tracking-[0.2em] text-keylime text-lg font-subheader">
                    {userRole.toUpperCase()}
                </h2>
                {onClose && (
                    <button
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="p-1 hover:bg-paper/10 rounded transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>
            <div className="h-px bg-paper/20 -mx-6 mb-6" />
            <nav className="flex-1">
                <ul className="space-y-6">
                    {sections.map(renderSection)}
                </ul>
            </nav>
            {userRole === "admin" && (
                <div className="mt-6">
                    <div className="h-px bg-paper/20 -mx-6 mb-4" />
                    <div className="space-y-2">
                        <Link
                            href="/admin/settings"
                            className="w-full flex items-center space-x-3 text-base text-paper hover:text-keylime transition-colors py-2"
                            onClick={onClose}
                        >
                            <User className="w-5 h-5 opacity-80" />
                            <span>Profile</span>
                        </Link>
                        <button
                            onClick={handleLogoutClick}
                            className="w-full flex items-center space-x-3 text-base text-paper hover:text-keylime transition-colors py-2"
                        >
                            <LogOut className="w-5 h-5 opacity-80" />
                            <span>Log out</span>
                        </button>
                    </div>
                </div>
            )}
        </aside>
    );
}

