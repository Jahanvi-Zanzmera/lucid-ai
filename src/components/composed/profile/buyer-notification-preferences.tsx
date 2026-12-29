"use client";

import { useState, useEffect } from "react";
import { userApi } from "@/api/user";
import type { NotificationPreferences, UpdateNotificationPreferencesRequest } from "@/api/user/types";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";

export default function BuyerNotificationPreferences() {
    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Load preferences on mount
    useEffect(() => {
        loadPreferences();
    }, []);

    const loadPreferences = async () => {
        try {
            setLoading(true);
            const response = await userApi.getNotificationPreferences();
            if (response.success && response.data) {
                setPreferences(response.data);
            } else {
                toast.error("Failed to load notification preferences");
            }
        } catch (error) {
            console.error("Error loading preferences:", error);
            toast.error("Failed to load notification preferences");
        } finally {
            setLoading(false);
        }
    };

    const updatePreference = async (
        category: 'inApp' | 'email',
        key: string,
        value: boolean
    ) => {
        if (!preferences) return;

        // Optimistic update
        const updatedPreferences: NotificationPreferences = {
            ...preferences,
            preferences: {
                ...preferences.preferences,
                [category]: {
                    ...preferences.preferences[category],
                    [key]: value,
                },
            },
        };
        setPreferences(updatedPreferences);

        try {
            setSaving(true);
            const updatePayload: UpdateNotificationPreferencesRequest = {
                preferences: updatedPreferences.preferences,
            };

            const response = await userApi.updateNotificationPreferences(updatePayload);
            if (response.success && response.data) {
                setPreferences(response.data);
                toast.success("Notification preferences updated");
            } else {
                // Revert on error
                setPreferences(preferences);
                toast.error("Failed to update preferences");
            }
        } catch (error) {
            console.error("Error updating preferences:", error);
            // Revert on error
            setPreferences(preferences);
            toast.error("Failed to update preferences");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Loader size="lg" />
            </div>
        );
    }

    if (!preferences) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">Failed to load notification preferences</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* In-App Notifications Section */}
            <div className="bg-paper border border-gray-200 rounded-lg p-6">
                <div className="mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">In-App Notifications</h4>
                    <p className="text-sm text-gray-500 mt-1">Manage your in-app notification settings</p>
                </div>
                <div className="space-y-4">
                    {/* Order Updates - mapped from commissionRequests for buyers */}
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Order Updates</h3>
                            <p className="text-sm text-night-sky/60">Get notified about your order status and updates</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences.preferences.inApp.commissionRequests}
                                onChange={(e) => updatePreference('inApp', 'commissionRequests', e.target.checked)}
                                disabled={saving}
                            />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine disabled:opacity-50"></div>
                        </label>
                    </div>

                    {/* Payment Updates - mapped from payoutUpdates for buyers */}
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Payment Updates</h3>
                            <p className="text-sm text-night-sky/60">Get notified about payment status and refunds</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences.preferences.inApp.payoutUpdates}
                                onChange={(e) => updatePreference('inApp', 'payoutUpdates', e.target.checked)}
                                disabled={saving}
                            />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine disabled:opacity-50"></div>
                        </label>
                    </div>

                    {/* System Updates */}
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">System Updates</h3>
                            <p className="text-sm text-night-sky/60">Get notified about platform updates and announcements</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences.preferences.inApp.systemUpdates}
                                onChange={(e) => updatePreference('inApp', 'systemUpdates', e.target.checked)}
                                disabled={saving}
                            />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine disabled:opacity-50"></div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Email Notifications Section */}
            <div className="bg-paper border border-gray-200 rounded-lg p-6">
                <div className="mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">Email Preferences</h4>
                    <p className="text-sm text-gray-500 mt-1">Manage your email notification settings</p>
                </div>
                <div className="space-y-4">
                    {/* Order Updates - mapped from commissionRequests for buyers */}
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Order Updates</h3>
                            <p className="text-sm text-night-sky/60">Get notified about your order status and updates</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences.preferences.email.commissionRequests}
                                onChange={(e) => updatePreference('email', 'commissionRequests', e.target.checked)}
                                disabled={saving}
                            />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine disabled:opacity-50"></div>
                        </label>
                    </div>

                    {/* Payment Updates - mapped from payoutUpdates for buyers */}
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Payment Updates</h3>
                            <p className="text-sm text-night-sky/60">Get notified about payment status and refunds</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences.preferences.email.payoutUpdates}
                                onChange={(e) => updatePreference('email', 'payoutUpdates', e.target.checked)}
                                disabled={saving}
                            />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine disabled:opacity-50"></div>
                        </label>
                    </div>

                    {/* System Updates */}
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">System Updates</h3>
                            <p className="text-sm text-night-sky/60">Get notified about platform updates and announcements</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={preferences.preferences.email.systemUpdates}
                                onChange={(e) => updatePreference('email', 'systemUpdates', e.target.checked)}
                                disabled={saving}
                            />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine disabled:opacity-50"></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
