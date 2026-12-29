import NotificationHistoryTable from "@/modules/admin/page/notifications/notification-history";

export default function AdminNotificationHistoryPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Notification History</h1>
                    <p className="text-gray-600 mt-2">View and filter all system notifications sent to users</p>
                </div>
                <NotificationHistoryTable />
            </div>
        </div>
    );
}

