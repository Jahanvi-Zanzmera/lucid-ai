/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Input, Button } from "@/components/ui";
import { userApi } from "@/api/user";
import { toast } from "sonner";
import { Eye, EyeOff, Key, Loader2 } from "lucide-react";

export default function SecurityTab() {
    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [showPasswords, setShowPasswords] = useState({
        old: false,
        new: false,
        confirm: false,
    });
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const handleChangePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        if (passwordData.newPassword.length < 8) {
            toast.error("Password must be at least 8 characters long");
            return;
        }

        try {
            setIsChangingPassword(true);
            const response = await userApi.changePassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword,
            });

            if (response.success) {
                toast.success("Password changed successfully");
                setPasswordData({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
            } else {
                toast.error(response.message || "Failed to change password");
            }
        } catch (error: any) {
            console.error("Error changing password:", error);
            toast.error(error?.message || "Failed to change password");
        } finally {
            setIsChangingPassword(false);
        }
    };

    return (
        <div className="space-y-8">
            <section>
                <h2 className="text-lg font-semibold text-night-sky mb-4">Change Password</h2>
                <div className="max-w-md space-y-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-night-sky font-medium">
                            Current Password
                        </label>
                        <div className="relative">
                            <Input
                                type={showPasswords.old ? "text" : "password"}
                                placeholder="Enter current password"
                                value={passwordData.oldPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => ({ ...prev, old: !prev.old }))}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-night-sky/60 hover:text-night-sky"
                            >
                                {showPasswords.old ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-night-sky font-medium">
                            New Password
                        </label>
                        <div className="relative">
                            <Input
                                type={showPasswords.new ? "text" : "password"}
                                placeholder="Enter new password (min. 8 characters)"
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-night-sky/60 hover:text-night-sky"
                            >
                                {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-night-sky font-medium">
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <Input
                                type={showPasswords.confirm ? "text" : "password"}
                                placeholder="Confirm new password"
                                value={passwordData.confirmPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-night-sky/60 hover:text-night-sky"
                            >
                                {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={handleChangePassword}
                        disabled={isChangingPassword || !passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                    >
                        {isChangingPassword ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Updating...
                            </>
                        ) : (
                            <>
                                <Key className="h-4 w-4 mr-2" />
                                Update Password
                            </>
                        )}
                    </Button>
                </div>
            </section>
        </div>
    );
}
