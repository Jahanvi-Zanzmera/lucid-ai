import BuyerTable from "@/modules/admin/page/users/buyer-table";

export default function AdminBuyersPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Buyer Management</h1>
                    <p className="text-gray-600 mt-2">Manage all buyers in the system with detailed information</p>
                </div>
                <BuyerTable />
            </div>
        </div>
    );
}

