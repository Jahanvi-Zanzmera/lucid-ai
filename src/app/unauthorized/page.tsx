/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import { Button } from "@/components/ui/";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function UnauthorizedPage() {
    const router = useRouter();
    const { logout } = useAuth();
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    const handleGoHome = () => {
        router.push("/");
    };

    const handleLogoutClick = () => {
        setShowLogoutDialog(true);
    };

    const handleConfirmLogout = () => {
        setShowLogoutDialog(false);
        logout();
        router.push("/signin");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full space-y-8 p-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">
                        Access Denied
                    </h1>
                    <p className="text-gray-600 mb-8">
                        You don't have permission to access this page. Please contact an administrator if you believe this is an error.
                    </p>
                    <div className="space-y-4">
                        <Button
                            onClick={handleGoHome}
                            className="w-full"
                        >
                            Go to Home
                        </Button>
                        <Button
                            onClick={handleLogoutClick}
                            variant="outline"
                            className="w-full"
                        >
                            Sign Out
                        </Button>
                    </div>
                </div>
            </div>
            <ConfirmDialog
                open={showLogoutDialog}
                onOpenChange={setShowLogoutDialog}
                title="Log out?"
                description="Are you sure you want to log out? You'll need to sign in again to access your account."
                confirmLabel="Log out"
                cancelLabel="Cancel"
                onConfirm={handleConfirmLogout}
                variant="default"
            />
        </div>
    );
}