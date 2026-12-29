import { Suspense } from "react";
import BuyerDashboard from "@/modules/buyer/page/dashboard/dashboard";
import Loader from "@/components/ui/loader";

export default function BuyerDashboardPage() {
    return (
        <Suspense fallback={
            <div className="flex justify-center items-center min-h-screen">
                <Loader size="lg" />
            </div>
        }>
            <BuyerDashboard />
        </Suspense>
    );
}
