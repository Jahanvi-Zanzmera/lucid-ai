import { Suspense } from "react";
import ArtistDashboard from "@/modules/artist/page/dashboard/dashboard";
import Loader from "@/components/ui/loader";

export default function ArtistDashboardPage() {
    return (
        <Suspense fallback={
            <div className="flex justify-center items-center min-h-screen">
                <Loader size="lg" />
            </div>
        }>
            <ArtistDashboard />
        </Suspense>
    );
}