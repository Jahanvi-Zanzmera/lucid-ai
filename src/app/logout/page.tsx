"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import Loader from "@/components/ui/loader";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function LogoutPage() {
    const { logout } = useAuth();
    const router = useRouter();
    const [showConfirmDialog, setShowConfirmDialog] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleConfirmLogout = () => {
        setIsLoggingOut(true);
        setShowConfirmDialog(false);
        logout();
        localStorage.clear();
    };

    // Handle redirect after logout
    useEffect(() => {
        if (isLoggingOut) {
            const id = setTimeout(() => {
                router.replace("/signin");
            }, 600);
            return () => clearTimeout(id);
        }
    }, [isLoggingOut, router]);

    const handleCancelLogout = () => {
        setShowConfirmDialog(false);
        // Redirect back to previous page or home
        router.back();
        // If there's no previous page, go to home
        setTimeout(() => {
            if (window.history.length <= 1) {
                router.replace("/");
            }
        }, 100);
    };

    return (
        <>
            <ConfirmDialog
                open={showConfirmDialog}
                onOpenChange={(open) => {
                    setShowConfirmDialog(open);
                    if (!open) {
                        handleCancelLogout();
                    }
                }}
                title="Log out?"
                description="Are you sure you want to log out? You'll need to sign in again to access your account."
                confirmLabel="Log out"
                cancelLabel="Cancel"
                onConfirm={handleConfirmLogout}
                variant="default"
            />
            {isLoggingOut && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <Loader size="lg"  />
                </div>
            )}
        </>
    );
}


