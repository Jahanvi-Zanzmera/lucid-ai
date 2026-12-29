import UserTable from "@/modules/admin/page/users/user-table";

export default function AdminUsersPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
                    <p className="text-gray-600 mt-2">Manage all users in the system</p>
                </div>
                <UserTable />
            </div>
        </div>
    );
}
