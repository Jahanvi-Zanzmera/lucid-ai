import { Metadata } from "next";
import { Suspense } from "react";
import BuyerLayout from "@/components/layout/buyer-layout";
import Loader from "@/components/ui/loader";

export const metadata: Metadata = {
    title: "Artwork Details | Lucid Art Intelligence",
    description: "View detailed information about this artwork",
};

export default function ArtworkDetailsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <BuyerLayout>
            <Suspense fallback={<div className="flex justify-center items-center min-h-[400px]"><Loader /></div>}>
                {children}
            </Suspense>
        </BuyerLayout>
    );
}
