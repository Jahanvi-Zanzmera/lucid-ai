"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { adminLuciApi, AdminQuickAction } from "@/api/luci";
import { useAuth } from "@/store/providers/auth-provider";
import { cn } from "@/lib/utils";
import { useScrollLock } from "@/hooks/ui/use-scroll-lock";

interface AdminLuciChatProps {
    isOpen: boolean;
    onClose: () => void;
}

interface AdminMessage {
    role: "user" | "assistant";
    content: string;
    timestamp: string;
    suggestions?: string[];
}

// Starfield background component (same as regular Luci)
function StarField() {
    const stars = Array.from({ length: 80 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 1.5 + 0.5,
        duration: Math.random() * 4 + 3,
        delay: Math.random() * 3,
    }));

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {stars.map((star) => (
                <motion.div
                    key={star.id}
                    className="absolute rounded-full bg-white/70"
                    style={{
                        left: `${star.x}%`,
                        top: `${star.y}%`,
                        width: `${star.size}px`,
                        height: `${star.size}px`,
                    }}
                    animate={{
                        opacity: [0.1, 0.6, 0.1],
                        scale: [1, 1.3, 1],
                    }}
                    transition={{
                        duration: star.duration,
                        repeat: Infinity,
                        delay: star.delay,
                        ease: "easeInOut",
                    }}
                />
            ))}
        </div>
    );
}

// Glowing orb component - Orange theme matching buyer/artist
function GlowOrb({ small = false }: { small?: boolean }) {
    const size = small ? "w-16 h-16" : "w-28 h-28";

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.5 }}
            className={`relative flex items-center justify-center ${size}`}
        >
            {/* Outer glow */}
            <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                    background: "radial-gradient(circle, rgba(251, 146, 60, 0.4) 0%, rgba(251, 146, 60, 0) 70%)",
                    filter: "blur(40px)",
                }}
                animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.4, 0.7, 0.4],
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />

            {/* Core sphere with gradient - Orange for Admin (same as buyer/artist) */}
            <motion.div
                className="relative w-full h-full rounded-full overflow-hidden"
                style={{
                    background: "linear-gradient(180deg, #FFA56B 0%, #FF8247 30%, #FF6B3D 60%, #E8562F 100%)",
                    boxShadow: `
                        0 0 40px rgba(255, 139, 71, 0.6),
                        0 0 80px rgba(255, 107, 61, 0.3),
                        inset 0 -30px 40px rgba(232, 86, 47, 0.4),
                        inset 0 20px 30px rgba(255, 165, 107, 0.3)
                    `,
                }}
                animate={{
                    boxShadow: [
                        "0 0 40px rgba(255, 139, 71, 0.6), 0 0 80px rgba(255, 107, 61, 0.3), inset 0 -30px 40px rgba(232, 86, 47, 0.4), inset 0 20px 30px rgba(255, 165, 107, 0.3)",
                        "0 0 50px rgba(255, 139, 71, 0.8), 0 0 100px rgba(255, 107, 61, 0.5), inset 0 -30px 40px rgba(232, 86, 47, 0.5), inset 0 20px 30px rgba(255, 165, 107, 0.4)",
                        "0 0 40px rgba(255, 139, 71, 0.6), 0 0 80px rgba(255, 107, 61, 0.3), inset 0 -30px 40px rgba(232, 86, 47, 0.4), inset 0 20px 30px rgba(255, 165, 107, 0.3)",
                    ],
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                {/* Horizontal wave lines */}
                <div className="absolute inset-0">
                    {[...Array(10)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-full"
                            style={{
                                height: "1.5px",
                                background: "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%)",
                                top: `${8 + i * 9}%`,
                                opacity: 0.6,
                            }}
                            animate={{
                                opacity: [0.3, 0.7, 0.3],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                delay: i * 0.15,
                                ease: "easeInOut",
                            }}
                        />
                    ))}
                </div>

                {/* Subtle shimmer effect */}
                <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{
                        background: "linear-gradient(135deg, transparent 30%, rgba(255, 255, 255, 0.15) 50%, transparent 70%)",
                    }}
                    animate={{
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            </motion.div>
        </motion.div>
    );
}

export default function AdminLuciChat({ isOpen, onClose }: AdminLuciChatProps) {
    const [messages, setMessages] = useState<AdminMessage[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showGlowOrb, setShowGlowOrb] = useState(false);
    
    // Persist hasStartedChat in localStorage so welcome screen only shows once per session
    const [hasStartedChat, setHasStartedChat] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('admin_luci_has_started_chat') === 'true';
        }
        return false;
    });
    const [quickActions, setQuickActions] = useState<AdminQuickAction[]>([]);
    const [currentSuggestions, setCurrentSuggestions] = useState<string[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const { currentUser } = useAuth();

    // Lock body scroll when chat is open
    useScrollLock(isOpen);

    // Load quick actions on mount
    useEffect(() => {
        if (isOpen && currentUser?.role === 'admin') {
            adminLuciApi.getQuickActions().then(response => {
                if (response.success && response.data) {
                    setQuickActions(response.data.quickActions || []);
                    setCurrentSuggestions(response.data.suggestedQueries || []);
                }
            }).catch(() => {
                // Set default suggestions
                setCurrentSuggestions([
                    "How are we doing today?",
                    "Revenue this month",
                    "User statistics",
                    "Pending reviews",
                    "Recent activity"
                ]);
            });
        }
    }, [isOpen, currentUser?.role]);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Focus input when chat opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const handleSend = useCallback(async (messageText?: string) => {
        const textToSend = messageText || input.trim();
        if (!textToSend || isLoading) return;

        const userMessage: AdminMessage = {
            role: "user",
            content: textToSend,
            timestamp: new Date().toISOString(),
        };

        setHasStartedChat(true);
        localStorage.setItem('admin_luci_has_started_chat', 'true');
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);
        setShowGlowOrb(true);

        try {
            const response = await adminLuciApi.chat({
                message: textToSend,
                includeHistory: true,
            });

            setShowGlowOrb(false);

            if (response.success && response.data) {
                const assistantMessage: AdminMessage = {
                    role: "assistant",
                    content: response.data.response || "I'm here to help with platform analytics!",
                    timestamp: new Date().toISOString(),
                    suggestions: response.data.suggestions,
                };
                setMessages((prev) => [...prev, assistantMessage]);
                
                // Update suggestions
                if (response.data.suggestions) {
                    setCurrentSuggestions(response.data.suggestions);
                }
            } else {
                throw new Error(response.message || "Failed to get response");
            }
        } catch (err: unknown) {
            console.error("Error chatting with Admin Luci:", err);
            setShowGlowOrb(false);
            const errorMessage: AdminMessage = {
                role: "assistant",
                content: "I apologize, but I'm having trouble fetching that data right now. Could you try again?",
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        handleSend(suggestion);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>

                    {/* Chat Window */}
                    <div
                        className="fixed bottom-10 right-4 md:right-6 z-50"
                        style={{ maxHeight: "calc(100vh - 4rem)" }}
                        onWheel={(e) => e.stopPropagation()}
                        onTouchMove={(e) => e.stopPropagation()}
                    >
                        {/* Animated glowing border wrapper */}
                        <div className="relative p-[1.5px] rounded-3xl">
                            {/* Subtle glowing effect - Orange */}
                            <motion.div
                                className="absolute inset-0 rounded-3xl"
                                style={{
                                    background: "linear-gradient(90deg, #FF6B3D, #FF8247, #FFA56B, #FF8247, #FF6B3D)",
                                    backgroundSize: "300% 300%",
                                    filter: "blur(6px)",
                                }}
                                initial={{ opacity: 0.5 }}
                                animate={{ opacity: 0.5 }}
                                exit={{ opacity: 0 }}
                            />

                            <motion.div
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{
                                    duration: 0.2,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className="relative flex h-[52vh] max-h-[450px] min-h-[340px] w-[calc(100vw-2rem)] sm:w-[340px] md:w-[380px] max-w-md flex-col rounded-3xl overflow-hidden shadow-2xl"
                                style={{
                                    background: "linear-gradient(180deg, #0a1628 0%, #0d1b2e 50%, #0a1628 100%)",
                                }}
                            >
                                {/* Starfield background */}
                                <StarField />

                                {/* Close button */}
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 z-50 rounded-full p-2 transition-colors hover:bg-white/10 cursor-pointer"
                                    aria-label="Close chat"
                                    style={{ color: '#FC4016' }}
                                >
                                    <X className="h-6 w-6" />
                                </button>

                                {/* Main Content */}
                                <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
                                    {/* Messages overlay */}
                                    {hasStartedChat && messages.length > 0 && (
                                        <div
                                            className="absolute inset-0 overflow-y-auto p-3 space-y-2 z-20 pt-12"
                                            style={{ overscrollBehavior: 'contain' }}
                                        >
                                            {messages.map((message, index) => (
                                                <MessageBubble key={index} message={message} />
                                            ))}
                                            {/* Show glowing orb when loading */}
                                            {showGlowOrb && (
                                                <div className="flex justify-center py-2">
                                                    <GlowOrb small={true} />
                                                </div>
                                            )}
                                            {isLoading && !showGlowOrb && (
                                                <div className="flex items-center gap-2 text-white">
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    <span className="text-xs">Luci is thinking...</span>
                                                </div>
                                            )}
                                            <div ref={messagesEndRef} />
                                        </div>
                                    )}

                                    {/* Welcome state */}
                                    {!hasStartedChat && (
                                        <>
                                            <GlowOrb />
                                            <motion.h2
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.3, duration: 0.5 }}
                                                className="mt-6 text-sm font-normal text-center tracking-wide px-4 leading-relaxed"
                                                style={{
                                                    fontFamily: "monospace",
                                                    color: "#f2ffb3"
                                                }}
                                            >
                                                Hi! I&apos;m Luci, your Admin Assistant. I can help you with platform analytics, user stats, revenue, reports, and more. What would you like to know?
                                            </motion.h2>

                                            {/* Quick Actions */}
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.5, duration: 0.3 }}
                                                className="mt-4 flex flex-wrap gap-2 justify-center px-4"
                                            >
                                                {(quickActions.length > 0 ? quickActions.slice(0, 4) : [
                                                    { label: "Platform Overview", query: "How are we doing today?" },
                                                    { label: "Revenue", query: "Revenue this month" },
                                                    { label: "User Stats", query: "User statistics" },
                                                    { label: "Pending Reviews", query: "Pending reviews" },
                                                ]).map((action, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => handleSuggestionClick(action.query)}
                                                        className="px-3 py-1.5 text-xs rounded-full bg-tangerine/20 text-tangerine hover:bg-tangerine/30 transition-colors border border-tangerine/30"
                                                    >
                                                        {action.label}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        </>
                                    )}
                                </div>

                                {/* Suggestions bar - show after messages */}
                                {hasStartedChat && currentSuggestions.length > 0 && !isLoading && (
                                    <div className="px-4 pb-2 relative z-30">
                                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                            {currentSuggestions.slice(0, 4).map((suggestion, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => handleSuggestionClick(suggestion)}
                                                    className="px-3 py-1 text-xs rounded-full bg-tangerine/20 text-tangerine hover:bg-tangerine/30 transition-colors border border-tangerine/30 whitespace-nowrap flex-shrink-0"
                                                >
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Input Field */}
                                <div className="p-4 relative z-30">
                                    <form onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
                                        <div className="relative flex items-center gap-2">
                                            {/* Text input with animated border */}
                                            <div className="relative flex-1">
                                                {/* Animated border glow - Orange */}
                                                <motion.div
                                                    className="absolute -inset-[1px] rounded-full"
                                                    style={{
                                                        background: "linear-gradient(90deg, #FF6B3D, #FF8247, #FFA56B, #FF8247, #FF6B3D)",
                                                        backgroundSize: "300% 300%",
                                                    }}
                                                    animate={{
                                                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                                                    }}
                                                    transition={{
                                                        duration: 4,
                                                        repeat: Infinity,
                                                        ease: "linear",
                                                    }}
                                                />
                                                {/* Glow effect */}
                                                <motion.div
                                                    className="absolute -inset-[2px] rounded-full"
                                                    style={{
                                                        background: "linear-gradient(90deg, #FF6B3D, #FF8247, #FFA56B, #FF8247, #FF6B3D)",
                                                        backgroundSize: "300% 300%",
                                                        filter: "blur(6px)",
                                                        opacity: 0.5,
                                                    }}
                                                    animate={{
                                                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                                                    }}
                                                    transition={{
                                                        duration: 4,
                                                        repeat: Infinity,
                                                        ease: "linear",
                                                    }}
                                                />
                                                <input
                                                    ref={inputRef}
                                                    type="text"
                                                    value={input}
                                                    onChange={(e) => setInput(e.target.value)}
                                                    onKeyDown={handleKeyDown}
                                                    placeholder="Ask about analytics, users, revenue..."
                                                    disabled={isLoading}
                                                    className="relative w-full rounded-full border-0 px-4 py-2.5 pr-12 text-sm text-white placeholder:text-gray-500 focus:outline-none disabled:opacity-50"
                                                    style={{
                                                        background: "rgba(10, 22, 40, 0.8)",
                                                        fontSize: "14px",
                                                    }}
                                                />
                                            </div>

                                            {/* Send button */}
                                            <button
                                                type="submit"
                                                disabled={isLoading || !input.trim()}
                                                className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full bg-tangerine hover:bg-tangerine/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-tangerine/30"
                                                aria-label="Send message"
                                                title="Send message"
                                            >
                                                {isLoading ? (
                                                    <Loader2 className="h-4 w-4 text-white animate-spin" />
                                                ) : (
                                                    <Send className="h-4 w-4 text-white" />
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}

function MessageBubble({ message }: { message: AdminMessage }) {
    const isUser = message.role === "user";

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "flex",
                isUser ? "justify-end" : "justify-start"
            )}
        >
            <div
                className={cn(
                    "max-w-[85%] px-3 py-2 break-words overflow-hidden",
                    isUser
                        ? "bg-night-sky text-paper rounded-2xl"
                        : ""
                )}
                style={!isUser ? { color: "#f2ffb3" } : {}}
            >
                <div className="text-xs leading-relaxed prose prose-sm max-w-none">
                    {isUser ? (
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    ) : (
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                p: ({ children }) => (
                                    <p className="mb-2 last:mb-0" style={{ color: "#f2ffb3" }}>{children}</p>
                                ),
                                strong: ({ children }) => (
                                    <strong className="font-bold" style={{ color: "#f2ffb3" }}>{children}</strong>
                                ),
                                em: ({ children }) => (
                                    <em className="italic" style={{ color: "#f2ffb3" }}>{children}</em>
                                ),
                                a: ({ href, children }) => (
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:underline font-medium"
                                        style={{ color: "#FFA56B" }}
                                    >
                                        {children}
                                    </a>
                                ),
                                ul: ({ children }) => (
                                    <ul className="list-disc list-inside space-y-1 my-2" style={{ color: "#f2ffb3" }}>
                                        {children}
                                    </ul>
                                ),
                                ol: ({ children }) => (
                                    <ol className="list-decimal list-inside space-y-1 my-2" style={{ color: "#f2ffb3" }}>
                                        {children}
                                    </ol>
                                ),
                                li: ({ children }) => (
                                    <li className="ml-2" style={{ color: "#f2ffb3" }}>{children}</li>
                                ),
                                h1: ({ children }) => (
                                    <h1 className="text-lg font-bold mb-2 mt-3" style={{ color: "#f2ffb3" }}>{children}</h1>
                                ),
                                h2: ({ children }) => (
                                    <h2 className="text-base font-bold mb-2 mt-2" style={{ color: "#f2ffb3" }}>{children}</h2>
                                ),
                                h3: ({ children }) => (
                                    <h3 className="text-sm font-bold mb-1 mt-2" style={{ color: "#f2ffb3" }}>{children}</h3>
                                ),
                                code: ({ className, children }) => {
                                    const isInline = !className;
                                    return isInline ? (
                                        <code className="bg-white/10 px-1 py-0.5 rounded text-xs" style={{ color: "#f2ffb3" }}>
                                            {children}
                                        </code>
                                    ) : (
                                        <code className="block bg-white/10 p-2 rounded text-xs my-2 overflow-x-auto" style={{ color: "#f2ffb3" }}>
                                            {children}
                                        </code>
                                    );
                                },
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-4 pl-3 italic my-2" style={{ borderColor: "#FFA56B", color: "#f2ffb3" }}>
                                        {children}
                                    </blockquote>
                                ),
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    )}
                </div>
                {message.timestamp && (
                    <p
                        className="mt-1 text-xs opacity-70"
                        style={!isUser ? { color: "#f2ffb3" } : {}}
                    >
                        {new Date(message.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </p>
                )}
            </div>
        </motion.div>
    );
}
