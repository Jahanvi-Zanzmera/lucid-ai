"use client";

import { useState } from "react";
import { useAuth } from "@/store/providers/auth-provider";

import StatusBadge from "@/components/ui/status-badge";
import { TabNavigation, ProfileTab, NotificationsTab, SecurityTab } from "@/components/settings";
import { UserProfile } from "@/api/common/profile-types";

type TabType = 'profile' | 'notifications' | 'security';

export default function ProfileEdit() {
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('profile');

    if (!currentUser || currentUser.role !== 'buyer') {
        return (
            <div className="px-6 sm:px-12 py-8">
                <p className="text-red-500">Unauthorized access</p>
            </div>
        );
    }

    return (
        <div className="bg-paper">
            <div className="px-6 sm:px-12 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="font-montserrat font-semibold text-[18px] sm:text-[20px] md:text-2xl text-night-sky uppercase">
                        Profile Settings
                    </h1>
                    <StatusBadge user={currentUser as UserProfile} />
                </div>

                {/* Tab Navigation */}
                <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

                {/* Tab Content */}
                {activeTab === 'profile' && <ProfileTab currentUser={currentUser} showSocialLinks={false} />}
                {activeTab === 'notifications' && <NotificationsTab />}
                {activeTab === 'security' && <SecurityTab />}
            </div>
        </div>
    );
}