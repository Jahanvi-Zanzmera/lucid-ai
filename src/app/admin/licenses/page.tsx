import LicensesTable from "@/modules/admin/page/licenses/licenses-table";

export default function AdminLicensesPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">License Management</h1>
                    <p className="text-gray-600 mt-2">Manage all licenses and track license usage</p>
                </div>
                <LicensesTable />
            </div>
        </div>
    );
}
