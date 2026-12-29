"use client";

import { User, Bell } from "lucide-react";

type TabType = 'profile' | 'notifications' | 'security';

interface TabNavigationProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
}

const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    // { id: 'security', label: 'Security', icon: Shield },
    // { id: 'preferences', label: 'Preferences', icon: Settings }
];

export default function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
    return (
        <div className="border-b border-night-sky/20 mb-8">
            <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => {
                    const IconComponent = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id as TabType)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === tab.id
                                ? 'border-tangerine text-tangerine'
                                : 'border-transparent text-night-sky/60 hover:text-night-sky hover:border-night-sky/30'
                                }`}
                        >
                            <IconComponent className="w-4 h-4 mr-2" />
                            {tab.label}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
