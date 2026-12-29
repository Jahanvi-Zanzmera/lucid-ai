import { ProtectedRoute } from "@/components/auth";
import NotificationsList from "@/components/composed/notifications/notifications-list";

export default function BuyerNotificationsPage() {
    return (
        <ProtectedRoute requiredRole="buyer">
            <div className="bg-paper min-h-screen">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 my-10">
                    <NotificationsList role="buyer" />
                </div>
            </div>
        </ProtectedRoute>
    );
}

