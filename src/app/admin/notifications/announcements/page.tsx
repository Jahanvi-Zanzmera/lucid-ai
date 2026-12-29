import SystemAnnouncementsForm from "@/modules/admin/page/notifications/system-announcements";

export default function AdminSystemAnnouncementsPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">System Announcements</h1>
                    <p className="text-gray-600 mt-2">Send system-wide announcements to users via notifications and email</p>
                </div>
                <SystemAnnouncementsForm />
            </div>
        </div>
    );
}

