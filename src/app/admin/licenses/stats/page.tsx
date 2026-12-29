import LicenseStats from "@/modules/admin/page/licenses/license-stats";

export default function AdminLicenseStatsPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">License Statistics</h1>
                    <p className="text-gray-600 mt-2">Comprehensive analytics and insights for license management</p>
                </div>
                <LicenseStats />
            </div>
        </div>
    );
}
