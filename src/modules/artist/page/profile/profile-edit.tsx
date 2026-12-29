"use client";

import { useState } from "react";
import { useAuth } from "@/store/providers/auth-provider";

import { TabNavigation, ProfileTab, NotificationsTab } from "@/components/settings";

type TabType = 'profile' | 'notifications';

export default function ProfileEdit() {
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('profile');

    if (!currentUser || currentUser.role !== 'artist') {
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
                <div className="flex items-center justify-between  my-10">
                    <h1 className="font-montserrat font-semibold text-[18px] sm:text-[20px] md:text-2xl text-night-sky uppercase">
                        Profile Settings
                    </h1>
                </div>

                {/* Tab Navigation */}
                <TabNavigation activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as TabType)} />

                {/* Tab Content */}
                {activeTab === 'profile' && <ProfileTab currentUser={currentUser} />}
                {activeTab === 'notifications' && <NotificationsTab />}
                {/* {activeTab === 'security' && <SecurityTab />} */}
                {/* {activeTab === 'preferences' && <PreferencesTab />} */}
            </div>
        </div>
    );  
}

