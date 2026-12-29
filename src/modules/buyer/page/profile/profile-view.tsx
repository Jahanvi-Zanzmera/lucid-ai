/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import { toast } from "sonner";
import Sidebar from "@/modules/buyer/components/sidebar";
import ProfileOverview from "@/components/composed/profile/profile-overview";
import Favorites from "@/modules/buyer/page/profile/favorites";
import { Button } from "@/components/ui";
import Image from "next/image";
import { Palette, Menu } from "lucide-react";
import ChangePasswordSection from "@/components/composed/profile/change-password-section";
import BuyerNotificationPreferences from "@/components/composed/profile/buyer-notification-preferences";
import OrderHistory from "@/components/composed/order/order-history";
import InvoiceList from "@/components/composed/invoice/invoice-list";
import { userApi } from "@/api/user";
import { Input, RadioGroup } from "@/components/ui";
import { Check, X, Pencil } from "lucide-react";
import { storeUserData } from "@/utils/auth";

export default function ProfileView() {
    const [tab, setTab] = useState<"FAVORITES" | "ORDER HISTORY" | "EXPIRING DOWNLOADS" | "INVOICES" | "ACCOUNT INFO" | "LOGOUT">("FAVORITES");
    const router = useRouter();
    const searchParams = useSearchParams();
    const { currentUser, logout, setCurrentUser } = useAuth();

    // Mobile sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Username edit state
    const [isEditingUsername, setIsEditingUsername] = useState(false);
    const [newUsername, setNewUsername] = useState("");
    const [isUpdatingUsername, setIsUpdatingUsername] = useState(false);

    // LUCI Sassiness Level state (default: minimal for buyers)
    const [sassinessLevel, setSassinessLevel] = useState<string>("minimal");
    const [pendingSassinessLevel, setPendingSassinessLevel] = useState<string>("minimal");
    const [luciPreferencesLoading, setLuciPreferencesLoading] = useState(false);
    const [sassinessChanged, setSassinessChanged] = useState(false);

    useEffect(() => {
        if (currentUser?.username) {
            setNewUsername(currentUser.username);
        }
    }, [currentUser?.username]);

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

    const handleSassinessLevelChange = (value: string) => {
        setPendingSassinessLevel(value);
        setSassinessChanged(value !== sassinessLevel);
    };

    const handleSaveSassinessLevel = async () => {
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
                toast.error(response.message || "Failed to update preference");
            }
        } catch (error) {
            console.error('Error updating sassiness level:', error);
            toast.error("Failed to update sassiness level");
        } finally {
            setLuciPreferencesLoading(false);
        }
    };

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

    // Handle tab selection from URL parameter
    useEffect(() => {
        const tabParam = searchParams.get("tab");
        if (tabParam) {
            const decodedTab = decodeURIComponent(tabParam) as typeof tab;
            if (["FAVORITES", "ORDER HISTORY", "EXPIRING DOWNLOADS", "INVOICES", "ACCOUNT INFO", "LOGOUT"].includes(decodedTab)) {
                setTab(decodedTab);
            }
        }
    }, [searchParams]);

    // Handle logout when LOGOUT tab is clicked
    useEffect(() => {
        if (tab === "LOGOUT") {
            logout();
            localStorage.clear();
            router.push("/signin");
        }
    }, [tab, logout, router]);

    const handleBecomeArtist = () => {
        if (!currentUser) {
            toast.error("Please sign in to become an artist");
            return;
        }
        router.push("/artist/onboarding");
    };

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
        <div className="bg-paper">
            <div className="mt-3 sm:mt-4">
                <ProfileOverview />
            </div>

            {/* Become an Artist Banner */}
            <div className="mx-4 sm:mx-6 mt-4 sm:mt-6">
                <div className="bg-tangerine p-4 sm:p-4 text-paper">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                        <div className="flex items-center space-x-3">
                            <div className="bg-paper/20 p-2 rounded-full flex-shrink-0">
                                <Palette className="h-4 w-4 sm:h-5 sm:w-5" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-semibold text-paper text-sm sm:text-base">Ready to showcase your amazing art?</h3>
                                <p className="text-xs sm:text-sm text-keylime">Join our community of global artists and start</p>
                            </div>
                        </div>
                        <Button
                            onClick={handleBecomeArtist}
                            variant="outline"
                            size="sm"
                            className="bg-paper border-tangerine text-tangerine hover:bg-paper hover:border-night-sky hover:text-night-sky w-full sm:w-auto flex-shrink-0 text-xs sm:text-sm"
                        >
                            <Palette className="h-4 w-4 mr-2" />
                            Become Artist
                        </Button>
                    </div>
                </div>
            </div>

            {/* Content area below overview: sidebar + tab content */}
            <div className="flex bg-night-sky min-h-[calc(100vh-7rem)] mt-4 sm:mt-6 relative">
                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 sm:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                        aria-label="Close sidebar"
                    />
                )}

                {/* Sidebar - Hidden on mobile, always visible on desktop */}
                <div
                    className={`
                        fixed sm:static inset-y-0 left-0 z-[60] sm:z-auto
                        transform transition-transform duration-300 ease-in-out
                        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}
                    `}
                >
                    <Sidebar active={tab} onChange={(newTab) => {
                        setTab(newTab);
                        setIsSidebarOpen(false); // Close sidebar on mobile after selection
                    }} />
                </div>

                <div className="flex-1 bg-paper min-w-0">
                    {/* Mobile Menu Button */}
                    <div className="sm:hidden flex items-center justify-between px-4 py-3 border-b border-gray-200">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="flex items-center gap-2 text-night-sky hover:text-tangerine transition-colors"
                            aria-label="Toggle menu"
                        >
                            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            <span className="font-medium text-sm">Menu</span>
                        </button>
                        <span className="text-sm text-gray-600 font-medium uppercase tracking-wide">{tab}</span>
                    </div>

                    <div className="relative h-[2px] w-auto mx-3 sm:mx-4 mb-4 sm:mb-6 mt-4 sm:mt-0">
                        <Image src="/icon/long_dashed_line_nightsky.svg" alt="divider" fill className="object-cover" priority />
                    </div>
                    <section className="px-4 sm:px-6 lg:px-12 pb-8 sm:pb-12">
                        {tab === "FAVORITES" && <Favorites />}

                        {tab === "ORDER HISTORY" && (
                            <OrderHistory type="buyer" userRole="buyer" />
                        )}

                        {tab === "EXPIRING DOWNLOADS" && (
                            <div className="text-center text-grey py-16">Expiring downloads will appear here</div>
                        )}

                        {tab === "ACCOUNT INFO" && (
                            <div className="space-y-4 sm:space-y-6">
                                <div className="text-center text-grey py-4 sm:py-6">
                                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Account Information</h3>
                                </div>

                                {/* Account Info */}
                                <div className="bg-paper border border-gray-200 rounded-lg p-4 sm:p-6">
                                    <div className="space-y-3 sm:space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2 py-2 border-b border-gray-100">
                                            <span className="text-sm sm:text-base text-gray-700">Email</span>
                                            <span className="text-sm sm:text-base text-gray-900 break-all">{currentUser?.email || "Not available"}</span>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 py-2 border-b border-gray-100">
                                            <span className="text-sm sm:text-base text-gray-700">Username</span>
                                            <div className="flex items-center gap-2">
                                                {isEditingUsername ? (
                                                    <div className="flex items-center gap-2 w-full sm:w-auto">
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
                                            <span className="text-sm sm:text-base text-gray-900">Buyer</span>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2 py-2 border-b border-gray-100">
                                            <span className="text-sm sm:text-base text-gray-700">Billing Info</span>
                                            <span className="text-sm sm:text-base text-gray-900">N/A</span>
                                        </div>
                                    </div>
                                </div>

                                {/* LUCI AI Sassiness Level */}
                                <div className="bg-paper border border-gray-200 rounded-lg p-4 sm:p-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4">
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-900">LUCI AI Sassiness Level</h3>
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
                                                label: "Minimal",
                                                description: "Professional and straightforward responses"
                                            },
                                            {
                                                value: "general",
                                                label: "General",
                                                description: "Friendly and conversational with subtle wit"
                                            },
                                            {
                                                value: "max",
                                                label: "Maximum",
                                                description: "Playfully sassy and witty personality"
                                            }
                                        ]}
                                        disabled={luciPreferencesLoading}
                                    />
                                </div>

                                {/* Email Preferences Section */}
                                <BuyerNotificationPreferences />

                                {/* Change Password Section */}
                                <ChangePasswordSection collapsible />
                            </div>
                        )}

                        {tab === "INVOICES" && (
                            <InvoiceList type="buyer" userRole="buyer" />
                        )}

                    </section>
                </div>
            </div>
        </div>
    );
}
