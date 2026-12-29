import ChatHistoryModule from "@/modules/admin/page/chat-history/chat-history";

export default function AdminChatHistoryPage() {
    return (
        <div className="min-h-screen bg-paper overflow-x-hidden">
            <div className="max-w-7xl mx-auto px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">User Chat History</h1>
                    <p className="text-gray-600 mt-2">View all user conversations with the chatbot</p>
                </div>
                <ChatHistoryModule />
            </div>
        </div>
    );
}

