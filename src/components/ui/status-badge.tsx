"use client";

import { UserProfile } from "@/api/common/profile-types";

interface StatusBadgeProps {
    user: UserProfile;
    size?: "sm" | "md" | "lg";
    showIcon?: boolean;
}

export default function StatusBadge({ user, size = "md", showIcon = true }: StatusBadgeProps) {
    const getStatusConfig = (status: string, isVerified: boolean) => {
        switch (status) {
            case "active":
                return {
                    label: isVerified ? "Verified" : "Active",
                    className: `bg-green-100 text-green-800 border-green-200`,
                    icon: isVerified ? "✓" : "●"
                };
            case "suspended":
                return {
                    label: "Suspended",
                    className: `bg-red-100 text-red-800 border-red-200`,
                    icon: "⚠"
                };
            case "pending":
                return {
                    label: isVerified ? "Verified" : "Pending Verification",
                    className: `bg-yellow-100 text-yellow-800 border-yellow-200`,
                    icon: "⏳"
                };
            default:
                return {
                    label: "Unknown",
                    className: `bg-gray-100 text-gray-800 border-gray-200`,
                    icon: "?"
                };
        }
    };

    const config = getStatusConfig(user.status, user.isVerified);

    const sizeClasses = {
        sm: "px-2 py-1 text-xs",
        md: "px-3 py-1 text-sm",
        lg: "px-4 py-2 text-base"
    };

    return (
        <div className={`inline-flex items-center gap-1 border rounded-full font-medium ${config.className} ${sizeClasses[size]}`}>
            {showIcon && (
                <span className="text-xs">{config.icon}</span>
            )}
            <span>{config.label}</span>
        </div>
    );
}