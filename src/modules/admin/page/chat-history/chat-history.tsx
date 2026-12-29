/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, MessageCircle, RefreshCw } from "lucide-react";
import { adminApi } from "@/api/admin";
import type { ChatUser, UserChatHistory } from "@/api/admin/types";
import { toast } from "sonner";
import { Loader } from "@/components/ui/loaders";
import { Button } from "@/components/ui/button";


export default function ChatHistoryModule() {
    const [users, setUsers] = useState<ChatUser[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [chatHistories, setChatHistories] = useState<Record<string, UserChatHistory>>({});
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadingChat, setLoadingChat] = useState(false);

    useEffect(() => {
        fetchChatUsers();
    }, []);

    const fetchChatUsers = async () => {
        try {
            setLoading(true);
            const response = await adminApi.getChatUsers();

            // Response is wrapped in ApiResponse, so access data property
            const data = (response as any).data || response;

            if (data.success) {
                setUsers(data.users || []);
                // Auto-select first user
                if (data.users && data.users.length > 0) {
                    setSelectedUserId(data.users[0].userId);
                    fetchUserChat(data.users[0].userId);
                }
            } else {
                toast.error("Failed to fetch users");
            }
        } catch (err: any) {
            console.error("Error fetching chat users:", err);
            toast.error(err.message || "An error occurred while fetching users");
        } finally {
            setLoading(false);
        }
    };

    const fetchUserChat = async (userId: string) => {
        // Check if already loaded
        if (chatHistories[userId]) {
            return;
        }

        try {
            setLoadingChat(true);
            const response = await adminApi.getUserChatHistory(userId);

            // Response might be direct or wrapped
            const data = (response as any).data || response;

            if (data.success) {
                setChatHistories(prev => ({
                    ...prev,
                    [userId]: data
                }));
            } else {
                toast.error("Failed to fetch chat history");
            }
        } catch (err: any) {
            console.error("Error fetching user chat:", err);
            toast.error(err.message || "An error occurred while fetching chat");
        } finally {
            setLoadingChat(false);
        }
    };

    const handleUserClick = (userId: string) => {
        setSelectedUserId(userId);
        fetchUserChat(userId);
    };

    const filteredUsers = useMemo(() => {
        return users.filter(user =>
            user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [users, searchQuery]);

    const selectedUser = useMemo(() => {
        return users.find(u => u.userId === selectedUserId);
    }, [users, selectedUserId]);

    const selectedUserChat = useMemo(() => {
        return selectedUserId ? chatHistories[selectedUserId] : null;
    }, [selectedUserId, chatHistories]);

    const formatTime = (date: string) => {
        const d = new Date(date);
        return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    };

    const formatDate = (date: string) => {
        const d = new Date(date);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (d.toDateString() === today.toDateString()) {
            return "Today";
        } else if (d.toDateString() === yesterday.toDateString()) {
            return "Yesterday";
        } else {
            return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-paper flex items-center justify-center">
                <div className="text-center">
                    <Loader />
                    <p className="mt-4 text-gray-600">Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-180px)] flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
            {/* Main Chat Interface */}
            <div className="flex-1 flex overflow-hidden">
                {/* Users List Sidebar */}
                <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
                    {/* Search & Refresh */}
                    <div className="p-4 border-b border-gray-200 space-y-3">
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-keylime"
                                />
                            </div>
                            <Button
                                onClick={fetchChatUsers}
                                variant="outline"
                                size="sm"
                                className="h-10"
                            >
                                <RefreshCw className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="text-xs text-gray-500">
                            {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'} with chat history
                        </div>
                    </div>

                    {/* Users List */}
                    <div className="flex-1 overflow-y-auto">
                        {filteredUsers.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                {searchQuery ? "No users match your search" : "No users found"}
                            </div>
                        ) : (
                            filteredUsers.map((user) => (
                                <div
                                    key={user.userId}
                                    onClick={() => handleUserClick(user.userId)}
                                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                                        selectedUserId === user.userId ? "bg-keylime/10" : ""
                                    }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <div className="w-10 h-10 rounded-full bg-keylime/20 flex items-center justify-center flex-shrink-0">
                                                    <span className="text-keylime font-semibold">
                                                        {user.username.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-semibold text-gray-900 truncate">
                                                        {user.fullName}
                                                    </h3>
                                                    <p className="text-sm text-gray-500 truncate">
                                                        @{user.username}
                                                    </p>
                                                </div>
                                            </div>
                                            {user.lastMessage && (
                                                <p className="text-sm text-gray-600 mt-2 truncate">
                                                    {user.lastMessage}
                                                </p>
                                            )}
                                        </div>
                                        <div className="ml-2 text-xs text-gray-500">
                                            {formatDate(user.lastActive)}
                                        </div>
                                    </div>
                                    <div className="mt-2 flex items-center justify-between">
                                        <span className="text-xs text-gray-500">
                                            {user.totalMessages} messages
                                        </span>
                                        <span className={`text-xs px-2 py-1 rounded ${
                                            user.role === 'admin' ? 'bg-red-100 text-red-700' :
                                            user.role === 'artist' ? 'bg-blue-100 text-blue-700' :
                                            'bg-green-100 text-green-700'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Messages Area */}
                <div className="flex-1 flex flex-col bg-gray-50">
                    {selectedUser ? (
                        <>
                            {/* Chat Header */}
                            <div className="bg-white border-b border-gray-200 px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-keylime/20 flex items-center justify-center">
                                        <span className="text-keylime font-semibold text-lg">
                                            {selectedUser.username.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <h2 className="font-semibold text-gray-900 text-lg">
                                            {selectedUser.fullName}
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            {selectedUser.email} • @{selectedUser.username}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Chat Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {loadingChat ? (
                                    <div className="text-center text-gray-500 mt-8">
                                        <Loader />
                                        <p className="mt-2">Loading chat...</p>
                                    </div>
                                ) : selectedUserChat && selectedUserChat.chatHistory.length > 0 ? (
                                    selectedUserChat.chatHistory.map((message, index) => (
                                        <div
                                            key={index}
                                            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                                        >
                                            <div
                                                className={`max-w-[70%] rounded-lg px-4 py-3 ${
                                                    message.role === "user"
                                                        ? "bg-keylime text-night-sky"
                                                        : "bg-white text-gray-900 border border-gray-200"
                                                }`}
                                            >
                                                <p className="text-sm whitespace-pre-wrap break-words">
                                                    {message.content}
                                                </p>
                                                <p className={`text-xs mt-1 ${
                                                    message.role === "user" ? "text-night-sky/70" : "text-gray-500"
                                                }`}>
                                                    {formatTime(message.timestamp)}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-gray-500 mt-8">
                                        No messages yet
                                    </div>
                                )}
                            </div>

                            {/* Chat Footer Info */}
                            {selectedUserChat && (
                                <div className="bg-white border-t border-gray-200 px-6 py-3">
                                    <div className="flex items-center justify-between text-sm text-gray-600">
                                        <span>Total messages: {selectedUserChat.totalMessages}</span>
                                        <span>Last active: {new Date(selectedUserChat.lastActive).toLocaleString()}</span>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center text-gray-500">
                                <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                <p className="text-lg">Select a user to view chat history</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
