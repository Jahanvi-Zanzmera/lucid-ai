"use client";

import { Suspense } from "react";
import { LicenseRequestPanel } from "@/modules/license-requests/license-request-panel";
import Loader from "@/components/ui/loader";

export default function BuyerLicenseRequestsPage() {
    return (
        <div className="min-h-screen bg-paper">
            <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Request license changes</h1>
                    <p className="text-gray-600 mt-2">
                        Need different usage rights or terms for an artwork? Send a request to our admin team.
                    </p>
                </div>
                <Suspense fallback={
                    <div className="flex items-center justify-center py-16">
                        <Loader />
                    </div>
                }>
                    <LicenseRequestPanel role="buyer" />
                </Suspense>
            </div>
        </div>
    );
}
