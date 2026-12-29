"use client";

import { Suspense } from "react";
import { LicenseRequestPanel } from "@/modules/license-requests/license-request-panel";
import Loader from "@/components/ui/loader";

export default function ArtistLicenseRequestsPage() {
    return (
        <div className="min-h-screen bg-paper my-10">
            <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">License customization requests</h1>
                    <p className="text-gray-600 mt-2">
                        Ask the Lucid admin team to adjust license terms for your artworks.
                    </p>
                </div>
                <Suspense fallback={
                    <div className="flex items-center justify-center py-16">
                        <Loader />
                    </div>
                }>
                    <LicenseRequestPanel role="artist" />
                </Suspense>
            </div>
        </div>
    );
}

