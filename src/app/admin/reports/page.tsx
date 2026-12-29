import ReportsTable from "@/modules/admin/page/reports/reports-table";

export default function AdminReportsPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Reported Artworks</h1>
                    <p className="text-gray-600 mt-2">Manage and review artwork reports submitted by users</p>
                </div>
                <ReportsTable />
            </div>
        </div>
    );
}

