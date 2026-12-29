/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import {
    Palette,
    BarChart3,
    Heart,
    Eye,
    User,
    LogOut,
    Menu,
} from "lucide-react";
import Sidebar, { type Tab } from "@/modules/artist/components/sidebar";
import Favorites from "@/modules/buyer/page/profile/favorites";
import { useStatistics } from "@/modules/artist/hooks/use-statistics";
import Loader from "@/components/ui/loader";
import ChangePasswordSection from "@/components/composed/profile/change-password-section";
import OrderHistory from "@/components/composed/order/order-history";
import InvoiceList from "@/components/composed/invoice/invoice-list";
import RadioGroup from "@/components/ui/radio-group";
import { userApi } from "@/api/user";
import { toast } from "sonner";
import { Button, Input } from "@/components/ui";
import { Check, X, Pencil } from "lucide-react";
import { storeUserData } from "@/utils/auth";

export default function Dashboard() {
    const { currentUser, setCurrentUser, logout } = useAuth();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>("OVERVIEW");
    const [sassinessLevel, setSassinessLevel] = useState<string>("general");
    const [pendingSassinessLevel, setPendingSassinessLevel] = useState<string>("general");
    const [luciPreferencesLoading, setLuciPreferencesLoading] = useState<boolean>(false);
    const [luciPreferencesError, setLuciPreferencesError] = useState<string | null>(null);
    const [sassinessChanged, setSassinessChanged] = useState(false);
    const statistics: ReturnType<typeof useStatistics> = useStatistics();
    const { stats, loading, error } = statistics;

    // Mobile sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Username edit state
    const [isEditingUsername, setIsEditingUsername] = useState(false);
    const [newUsername, setNewUsername] = useState("");
    const [isUpdatingUsername, setIsUpdatingUsername] = useState(false);

    useEffect(() => {
        if (currentUser?.username) {
            setNewUsername(currentUser.username);
        }
    }, [currentUser?.username]);

    const handleUpdateUsername = async () => {
        if (!newUsername.trim() || newUsername === currentUser?.username) {
            setIsEditingUsername(false);
            return;
        }

        setIsUpdatingUsername(true);
        try {
            const response = await userApi.updateProfile({ username: newUsername });
            if (response.success) {
                toast.success("Username updated successfully");
                setIsEditingUsername(false);

                // Update the context and localStorage with the new username
                const updatedUser = { ...currentUser, username: newUsername };
                setCurrentUser(updatedUser as any);
                storeUserData(updatedUser);
            } else {
                toast.error(response.message || "Failed to update username");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to update username");
        } finally {
            setIsUpdatingUsername(false);
        }
    };

    const handleSassinessLevelChange = (value: string) => {
        setPendingSassinessLevel(value);
        setSassinessChanged(value !== sassinessLevel);
    };

    const handleSaveSassinessLevel = async () => {
        setLuciPreferencesError(null);
        setLuciPreferencesLoading(true);
        
        try {
            const response = await userApi.updateLuciPreferences({ 
                sassinessLevel: pendingSassinessLevel as 'minimal' | 'general' | 'max' 
            });
            
            if (response.success) {
                setSassinessLevel(pendingSassinessLevel);
                setSassinessChanged(false);
                toast.success("LUCI sassiness level updated!");
            } else {
                setLuciPreferencesError(response.message || "Failed to update preference");
                toast.error(response.message || "Failed to update preference");
            }
        } catch (error) {
            console.error('Error updating sassiness level:', error);
            setLuciPreferencesError("Failed to update preference");
            toast.error("Failed to update sassiness level");
        } finally {
            setLuciPreferencesLoading(false);
        }
    };

    const handleBackToProfile = () => {
        router.push(`/artist/profile`);
    };

    const handleLogout = () => {
        logout();
        localStorage.clear();
        router.push("/signin");
    };

    // Fetch current sassiness level on mount
    useEffect(() => {
        const fetchLuciPreferences = async () => {
            try {
                const response = await userApi.getLuciPreferences();
                if (response.success && response.data?.sassinessLevel) {
                    setSassinessLevel(response.data.sassinessLevel);
                    setPendingSassinessLevel(response.data.sassinessLevel);
                }
            } catch (error) {
                console.warn('Could not fetch LUCI preferences:', error);
            }
        };
        
        if (currentUser?.id) {
            fetchLuciPreferences();
        }
    }, [currentUser?.id]);

    // Handle tab selection from URL parameter
    useEffect(() => {
        const tabParam = searchParams.get("tab");
        if (tabParam) {
            const decodedTab = decodeURIComponent(tabParam) as Tab;
            if (["OVERVIEW", "FAVORITES", "SALES HISTORY", "ORDER HISTORY", "INVOICES", "ACCOUNT INFO", "EXPIRING DOWNLOADS", "LUCI AI"].includes(decodedTab)) {
                setActiveTab(decodedTab);
            }
        }
    }, [searchParams]);

    const statsCards = useMemo(() => {
        if (!stats) return [];

        return [
            { label: "Total Artworks", value: stats.artworks.total.toString(), icon: Palette, color: "text-tangerine" },
            { label: "Projects", value: stats.projects.total.toString(), icon: BarChart3, color: "text-tangerine" },
            { label: "Total Views", value: stats.engagement.totalViews.toString(), icon: Eye, color: "text-tangerine" },
            { label: "Favorites", value: stats.engagement.totalFavorites.toString(), icon: Heart, color: "text-tangerine" },
        ];
    }, [stats]);

    // Tab-specific headers
    const tabHeaders = useMemo(() => {
        const headers: Record<Tab, { title: string; description: string }> = {
            OVERVIEW: {
                title: `Welcome, ${currentUser?.username || "Artist"}!`,
                description: "Here's what's happening with your artist profile."
            },
            FAVORITES: {
                title: "My Favorites",
                description: ""
            },
            "SALES HISTORY": {
                title: "Sales History",
                description: "View artworks you've sold and track your sales"
            },
            "ORDER HISTORY": {
                title: "Order History",
                description: "View artworks you've purchased"
            },
            "INVOICES": {
                title: "Invoices",
                description: "View and download invoices for your completed sales"
            },
            "EXPIRING DOWNLOADS": {
                title: "Expiring Downloads",
                description: "Artworks with downloads that are about to expire"
            },
            "ACCOUNT INFO": {
                title: "Account Information",
                description: "Manage your account settings and preferences"
            },
            "LUCI AI": {
                title: "LUCI AI",
                description: "Configure your LUCI AI assistant preferences"
            }
        };
        return headers[activeTab];
    }, [activeTab, currentUser?.username]);

    // Lock body scroll when mobile sidebar is open
    useEffect(() => {
        if (isSidebarOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        
        // Cleanup on unmount
        return () => {
            document.body.style.overflow = '';
        };
    }, [isSidebarOpen]);



    return (
        <div className="min-h-screen bg-paper flex relative">
            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                    aria-label="Close sidebar"
                />
            )}

            {/* Sidebar - Hidden on mobile, always visible on desktop */}
            <div
                className={`
                    fixed lg:static inset-y-0 left-0 z-[60] lg:z-auto
                    transform transition-transform duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
            >
                <Sidebar className="my-0 lg:my-12 h-full" active={activeTab} onChange={(tab) => {
                    setActiveTab(tab);
                    setIsSidebarOpen(false); // Close sidebar on mobile after selection
                }} />
            </div>

            <div className="flex-1 w-full min-w-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                    {/* Header with action buttons */}
                    <div className="mb-6 sm:mb-8">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                            <div className="flex items-start gap-3">
                                {/* Mobile Menu Button */}
                                <button
                                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                    className="lg:hidden flex-shrink-0 p-2 -ml-2 text-gray-600 hover:text-gray-900 transition-colors"
                                    aria-label="Toggle menu"
                                >
                                    {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                                </button>
                                
                                <div>
                                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                        {tabHeaders.title}
                                    </h1>
                                    {tabHeaders.description && (
                                        <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">
                                            {tabHeaders.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2 sm:gap-3 flex-shrink-0">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleBackToProfile}
                                    className="flex items-center gap-2 text-xs sm:text-sm"
                                >
                                    Back to Profile
                                </Button>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 text-xs sm:text-sm"
                                >
                                    Log Out
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === "OVERVIEW" && (
                        <>
                            {loading && (
                                <div className="flex justify-center items-center py-12">
                                    <Loader />
                                </div>
                            )}

                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                                    <p className="text-red-600">Error loading statistics: {error}</p>
                                </div>
                            )}

                            {stats && !loading && (
                                <>
                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                                        {statsCards.map((stat, index) => (
                                            <div key={index} className="bg-paper border border-tangerine rounded-lg shadow-sm p-4 sm:p-6">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs sm:text-sm font-medium text-gray-600">{stat.label}</p>
                                                        <p className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</p>
                                                    </div>
                                                    <stat.icon className={`h-6 w-6 sm:h-8 sm:w-8 ${stat.color}`} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                </>
                            )}
                        </>
                    )}


                    {activeTab === "EXPIRING DOWNLOADS" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <div className="text-center text-gray-500 py-12 sm:py-16 text-sm sm:text-base">
                                Expiring downloads will appear here
                            </div>
                        </div>
                    )}

                    {activeTab === "FAVORITES" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <Favorites />
                        </div>
                    )}

                    {activeTab === "SALES HISTORY" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <OrderHistory type="artist" userRole="artist" />
                        </div>
                    )}

                    {activeTab === "ORDER HISTORY" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <OrderHistory type="buyer" userRole="artist" />
                        </div>
                    )}

                    {activeTab === "INVOICES" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <InvoiceList type="artist" userRole="artist" />
                        </div>
                    )}

                    {activeTab === "ACCOUNT INFO" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <div className="space-y-4 sm:space-y-6">
                                {/* Account Info Display */}
                                <div className="bg-paper border border-gray-200 rounded-lg p-4 sm:p-6">
                                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Account Information</h3>
                                    <div className="space-y-3 sm:space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2 py-2 border-b border-gray-100">
                                            <span className="text-sm sm:text-base text-gray-700">Email</span>
                                            <span className="text-sm sm:text-base text-gray-900 break-all">{currentUser?.email || "Not available"}</span>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 py-2 border-b border-gray-100">
                                            <span className="text-sm sm:text-base text-gray-700">Username</span>
                                            <div className="flex items-center gap-2">
                                                {isEditingUsername ? (
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            value={newUsername}
                                                            onChange={(e) => setNewUsername(e.target.value)}
                                                            className="h-8 w-full sm:w-40 text-sm"
                                                            rounded="md"

                                                        />
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={handleUpdateUsername}
                                                            disabled={isUpdatingUsername}
                                                            className="h-8 w-8 flex-shrink-0"
                                                        >
                                                            <Check className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() => {
                                                                setIsEditingUsername(false);
                                                                setNewUsername(currentUser?.username || "");
                                                            }}
                                                            disabled={isUpdatingUsername}
                                                            className="h-8 w-8 text-red-600 hover:text-red-700 flex-shrink-0"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <span className="text-sm sm:text-base text-gray-900">{currentUser?.username || "Not available"}</span>
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            onClick={() => setIsEditingUsername(true)}
                                                            className="text-gray-400 hover:text-tangerine flex-shrink-0"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2 py-2 border-b border-gray-100">
                                            <span className="text-sm sm:text-base text-gray-700">Account Type</span>
                                            <span className="text-sm sm:text-base text-gray-900">Artist</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Change Password Section */}
                                <ChangePasswordSection collapsible />
                            </div>
                        </div>
                    )}

                    {activeTab === "LUCI AI" && (
                        <div className="bg-paper rounded-lg shadow-sm border p-4 sm:p-6">
                            <div className="space-y-4 sm:space-y-6">
                                {luciPreferencesLoading && (
                                    <div className="flex justify-center items-center py-12">
                                        <Loader />
                                    </div>
                                )}

                                {luciPreferencesError && (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                                        <p className="text-sm sm:text-base text-red-600">{luciPreferencesError}</p>
                                    </div>
                                )}

                                {!luciPreferencesLoading && (
                                    <div className="bg-paper border border-gray-200 rounded-lg p-4 sm:p-6">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4">
                                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Sassiness Level</h3>
                                            <Button
                                                onClick={handleSaveSassinessLevel}
                                                disabled={!sassinessChanged || luciPreferencesLoading}
                                                size="sm"
                                                className={`transition-all w-full sm:w-auto ${sassinessChanged ? 'bg-tangerine hover:bg-tangerine/90 text-white' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                                            >
                                                {luciPreferencesLoading ? "Saving..." : "Save"}
                                            </Button>
                                        </div>
                                        <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
                                            Choose the level of sassiness for your LUCI AI assistant
                                        </p>
                                        <RadioGroup
                                            name="sassiness"
                                            value={pendingSassinessLevel}
                                            onChange={handleSassinessLevelChange}
                                            options={[
                                                {
                                                    value: "minimal",
                                                    label: "Minimal Sassiness",
                                                    description: "Professional and straightforward responses"
                                                },
                                                {
                                                    value: "general",
                                                    label: "General Sassiness",
                                                    description: "Balanced tone with a touch of personality"
                                                },
                                                {
                                                    value: "max",
                                                    label: "Max Sassiness",
                                                    description: "Full personality with witty and playful responses"
                                                }
                                            ]}
                                            variant="tangerine"
                                            spacing="loose"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
