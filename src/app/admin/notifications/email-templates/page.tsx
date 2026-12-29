"use client";
import { useCallback, useRef } from "react";
import EmailTemplatesTable from "@/modules/admin/page/notifications/email-templates";
import EmailTemplateCreate from "@/modules/admin/page/notifications/email-template-create";

export default function AdminEmailTemplatesPage() {
    const refetchRef = useRef<(() => void) | null>(null);

    const handleReady = useCallback(({ refetch }: { refetch: () => void }) => {
        refetchRef.current = refetch;
    }, []);

    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Email Templates</h1>
                        <p className="text-gray-600 mt-2">Manage email templates for system notifications and announcements</p>
                    </div>
                    <EmailTemplateCreate onSuccess={() => refetchRef.current?.()} />
                </div>
                <EmailTemplatesTable onReady={handleReady} />
            </div>
        </div>
    );
}

