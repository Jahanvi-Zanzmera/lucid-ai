"use client";

import { LicenseRequestAdminPanel } from "@/modules/license-requests/license-request-admin-panel";

export default function AdminLicenseRequestsPage() {
    return (
        <div className="min-h-screen bg-paper">
            <div className="max-w-6xl mx-auto px-8 py-10 space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">License customization requests</h1>
                    <p className="text-gray-600 mt-2">
                        Review artist and buyer requests, provide guidance, and approve or reject changes.
                    </p>
                </div>
                <LicenseRequestAdminPanel />
            </div>
        </div>
    );
}

