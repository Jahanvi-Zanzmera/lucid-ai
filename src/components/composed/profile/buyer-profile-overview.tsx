"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/store/providers/auth-provider";
import { Button } from "@/components/ui";

interface BuyerProfileOverviewProps {
    refreshTrigger?: number;
    userId?: string;
    userProfile?: unknown;
}

export default function BuyerProfileOverview({ }: BuyerProfileOverviewProps) {
    const router = useRouter();
    const { logout } = useAuth();
    const headingText = "MY PROFILE";

    const handleLogout = () => {
        logout();
        localStorage.clear();
        router.push("/signin");
    };

    return (
        <section className="w-full px-6 py-3 bg-paper">
            <Button
                onClick={handleLogout}
                variant="secondary"
                size="sm"
                className="bg-lavender text-night-sky border-lavender float-right py-0 px-6"
            >
                Log Out
            </Button>
            <div className="flex items-center justify-between">
                <h2 className="font-montserrat font-semibold text-2xl text-night-sky uppercase tracking-wide mt-10">
                    {headingText}
                </h2>

            </div>
        </section>
    );
}
