"use client";

import { useState, useEffect } from "react";
import { userApi } from "@/api/user";
import type { NotificationPreferences, UpdateNotificationPreferencesRequest } from "@/api/user/types";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";
import { Button } from "@/components/ui";

export default function NotificationsTab() {
    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
    const [originalPreferences, setOriginalPreferences] = useState<NotificationPreferences | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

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
                setOriginalPreferences(response.data);
                setHasUnsavedChanges(false);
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

    const updatePreference = (
        category: 'inApp' | 'email',
        key: string,
        value: boolean
    ) => {
        if (!preferences) return;

        // Update local state only (don't save yet)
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
        setHasUnsavedChanges(true);
    };

    const handleSave = async () => {
        if (!preferences || !hasUnsavedChanges) return;

        try {
            setSaving(true);
            const updatePayload: UpdateNotificationPreferencesRequest = {
                preferences: preferences.preferences,
            };

            const response = await userApi.updateNotificationPreferences(updatePayload);
            if (response.success && response.data) {
                setPreferences(response.data);
                setOriginalPreferences(response.data);
                setHasUnsavedChanges(false);
                toast.success("Notification preferences updated");
            } else {
                toast.error("Failed to update preferences");
            }
        } catch (error) {
            console.error("Error updating preferences:", error);
            toast.error("Failed to update preferences");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (originalPreferences) {
            setPreferences(originalPreferences);
            setHasUnsavedChanges(false);
            toast.info("Changes discarded");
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
                <p className="text-night-sky">Failed to load notification preferences</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <section>
                <h2 className="text-lg font-semibold text-night-sky mb-4">Notification Preferences</h2>
                <p className="text-sm text-night-sky/60 mb-6">
                    Choose which notifications you want to receive. You can control both in-app and email notifications separately.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* In-App Notifications Section */}
                    <div>
                        <h3 className="text-base font-medium text-night-sky mb-4">In-App Notifications</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                                <div>
                                    <h4 className="font-medium text-night-sky">Commission Requests</h4>
                                    <p className="text-sm text-night-sky/60">Get notified when someone requests a commission</p>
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

                            <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                                <div>
                                    <h4 className="font-medium text-night-sky">Payout Updates</h4>
                                    <p className="text-sm text-night-sky/60">Get notified about payment and payout status</p>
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

                            <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                                <div>
                                    <h4 className="font-medium text-night-sky">System Updates</h4>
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
                    <div>
                        <h3 className="text-base font-medium text-night-sky mb-4">Email Notifications</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                                <div>
                                    <h4 className="font-medium text-night-sky">Commission Requests</h4>
                                    <p className="text-sm text-night-sky/60">Receive email when someone requests a commission</p>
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

                            <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                                <div>
                                    <h4 className="font-medium text-night-sky">Payout Updates</h4>
                                    <p className="text-sm text-night-sky/60">Receive email about payment and payout status</p>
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

                            <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                                <div>
                                    <h4 className="font-medium text-night-sky">System Updates</h4>
                                    <p className="text-sm text-night-sky/60">Receive email about platform updates and announcements</p>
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
            </section>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-4 pt-6 pb-6">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                    disabled={!hasUnsavedChanges || saving}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleSave}
                    disabled={!hasUnsavedChanges || saving}
                >
                    {saving ? "Saving..." : "Save Changes"}
                </Button>
            </div>
        </div>
    );
}
