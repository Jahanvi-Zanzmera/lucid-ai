"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Image as ImageIcon, XCircle, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { luciApi, LuciMessage } from "@/api/luci";
import { userApi } from "@/api/user";
import { useAuth } from "@/store/providers/auth-provider";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useScrollLock } from "@/hooks/ui/use-scroll-lock";

// ============================================================================
// GIF TO VIDEO CONVERTER - Converts animated GIF to MP4 video
// ============================================================================
async function convertGifToVideo(gifFile: File): Promise<File> {
    return new Promise((resolve, reject) => {
        // Create an image element to load the GIF
        const img = document.createElement('img');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
        }

        img.onload = async () => {
            // Set canvas size to match the GIF
            canvas.width = img.width;
            canvas.height = img.height;

            // Get canvas stream for recording
            const stream = canvas.captureStream(30); // 30 FPS

            // Check for supported MIME types
            let mimeType = 'video/webm;codecs=vp9';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'video/webm;codecs=vp8';
                if (!MediaRecorder.isTypeSupported(mimeType)) {
                    mimeType = 'video/webm';
                    if (!MediaRecorder.isTypeSupported(mimeType)) {
                        mimeType = 'video/mp4';
                    }
                }
            }

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType,
                videoBitsPerSecond: 2500000 // 2.5 Mbps
            });

            const chunks: Blob[] = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: mimeType.split(';')[0] });
                const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
                const videoFile = new File([blob], `converted-gif.${extension}`, {
                    type: mimeType.split(';')[0]
                });
                resolve(videoFile);
            };

            mediaRecorder.onerror = (e) => {
                reject(new Error('MediaRecorder error: ' + e));
            };

            // Start recording
            mediaRecorder.start();

            // Draw the GIF frames to canvas
            // GIFs typically run at around 10-15 FPS, we'll record for 3 seconds
            // to capture the animation loop
            const recordDuration = 3000; // 3 seconds
            const frameInterval = 1000 / 30; // 30 FPS
            let elapsed = 0;

            const drawFrame = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);

                elapsed += frameInterval;
                if (elapsed < recordDuration) {
                    requestAnimationFrame(drawFrame);
                } else {
                    // Stop recording after duration
                    mediaRecorder.stop();
                }
            };

            drawFrame();
        };

        img.onerror = () => {
            reject(new Error('Failed to load GIF image'));
        };

        // Load the GIF
        const reader = new FileReader();
        reader.onload = (e) => {
            img.src = e.target?.result as string;
        };
        reader.onerror = () => {
            reject(new Error('Failed to read GIF file'));
        };
        reader.readAsDataURL(gifFile);
    });
}

interface LuciChatProps {
    isOpen: boolean;
    onClose: () => void;
}

// Starfield background component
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

export default function LuciChat({ isOpen, onClose }: LuciChatProps) {
    const [messages, setMessages] = useState<LuciMessage[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showGlowOrb, setShowGlowOrb] = useState(false);
    
    // Persist hasStartedChat in localStorage so welcome screen only shows once per session
    const [hasStartedChat, setHasStartedChat] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('luci_has_started_chat') === 'true';
        }
        return false;
    });
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
    const [videoPreview, setVideoPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { currentUser } = useAuth();
    const pathname = usePathname();

    // Lock body scroll when chat is open
    useScrollLock(isOpen);


    // Generate consistent userId
    const getUserId = useCallback(() => {
        if (currentUser?.id) return currentUser.id;
        // Use localStorage for guest persistence
        let guestId = localStorage.getItem("luci_guest_id");
        if (!guestId) {
            guestId = `guest_${Date.now()}`;
            localStorage.setItem("luci_guest_id", guestId);
        }
        return guestId;
    }, [currentUser?.id]);

    // State for GIF conversion loading
    const [isConvertingGif, setIsConvertingGif] = useState(false);

    // Process media file (shared by file input and drag-and-drop) - supports image, video, and GIF
    const processMediaFile = async (file: File) => {
        // Check if file is a video
        if (file.type.startsWith('video/')) {
            // Check video file size (max 300MB for videos)
            if (file.size > 300 * 1024 * 1024) {
                alert('Video size should be less than 300MB');
                return;
            }
            setSelectedVideo(file);
            // Create video preview URL
            const reader = new FileReader();
            reader.onloadend = () => {
                setVideoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            return;
        }

        // Check if file is a GIF - convert to video
        if (file.type === 'image/gif') {
            // Check GIF file size (max 50MB for GIFs)
            if (file.size > 50 * 1024 * 1024) {
                alert('GIF size should be less than 50MB');
                return;
            }

            try {
                setIsConvertingGif(true);
                console.log('🎬 Converting GIF to video...');

                // Convert GIF to video
                const videoFile = await convertGifToVideo(file);
                console.log('✅ GIF converted to video:', videoFile.name, videoFile.type, videoFile.size);

                // Set the converted video
                setSelectedVideo(videoFile);

                // Create video preview URL
                const reader = new FileReader();
                reader.onloadend = () => {
                    setVideoPreview(reader.result as string);
                };
                reader.readAsDataURL(videoFile);
            } catch (error) {
                console.error('❌ Failed to convert GIF to video:', error);
                alert('Failed to process GIF. Please try again or use a different file.');
            } finally {
                setIsConvertingGif(false);
            }
            return;
        }

        // Check if file is an image (but not GIF, which is already handled above)
        if (!file.type.startsWith('image/')) {
            alert('Please select an image, video, or GIF file');
            return;
        }

        // Check image file size (max 200MB for images)
        if (file.size > 200 * 1024 * 1024) {
            alert('Image size should be less than 200MB');
            return;
        }

        setSelectedImage(file);
        // Create image preview URL
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    // Handle media selection from file input (image or video)
    const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processMediaFile(file);
            // Refocus input after file selection so Enter key works
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    // Handle drag and drop
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        // Only set isDragging to false if we're actually leaving the container
        // (not just moving to a child element)
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX;
        const y = e.clientY;
        if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (isLoading || isConvertingGif) return;

        const file = e.dataTransfer.files?.[0];
        if (file) {
            processMediaFile(file);
            // Refocus input after drag-and-drop so Enter key works
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    // Remove selected media (image or video)
    const handleRemoveMedia = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setSelectedVideo(null);
        setVideoPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Convert media (image or video) to base64
    const convertMediaToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                resolve(reader.result as string);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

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

    // Track page view on pathname change
    useEffect(() => {
        if (currentUser?.id && pathname) {
            luciApi.trackActivity({
                userId: currentUser.id,
                type: "page_view",
                data: { page: pathname }
            }).catch(() => { }); // Silent fail
        }
    }, [pathname, currentUser?.id]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if ((!input.trim() && !selectedImage && !selectedVideo) || isLoading) return;

        // Determine media type for user message
        let mediaContent = input.trim();
        if (!mediaContent) {
            mediaContent = selectedVideo ? "🎬 [Video uploaded]" : "📷 [Image uploaded]";
        }

        const userMessage: LuciMessage = {
            role: "user",
            content: mediaContent,
            timestamp: new Date().toISOString(),
            imageUrl: imagePreview || undefined,
            videoUrl: videoPreview || undefined,
        };

        console.log('📤 Sending message with media:', {
            hasImage: !!imagePreview,
            hasVideo: !!videoPreview,
            imageUrlLength: imagePreview?.length,
            videoUrlLength: videoPreview?.length,
            content: userMessage.content
        });

        setHasStartedChat(true);
        localStorage.setItem('luci_has_started_chat', 'true');
        setMessages((prev) => [...prev, userMessage]);
        const currentInput = input.trim();
        const currentImage = selectedImage;
        const currentVideo = selectedVideo;
        setInput("");
        setIsLoading(true);
        setShowGlowOrb(true);

        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let response: any;

            // Prepare media data if image or video is selected
            let imageBase64: string | undefined;
            let videoBase64: string | undefined;

            if (currentImage) {
                imageBase64 = await convertMediaToBase64(currentImage);
            }

            if (currentVideo) {
                videoBase64 = await convertMediaToBase64(currentVideo);
            }

            // Determine default message based on media type
            let defaultMessage = "What's in this?";
            if (currentVideo) {
                defaultMessage = "What's in this video?";
            } else if (currentImage) {
                defaultMessage = "What's in this image?";
            }

            // Use authenticated API if user is logged in, otherwise use guest API
            if (currentUser?.id) {
                // Authenticated user - fetch preferences and use token-based API
                let sassinessLevel: 'minimal' | 'general' | 'max' | undefined;
                try {
                    const prefsResponse = await userApi.getLuciPreferences();
                    if (prefsResponse.success && prefsResponse.data?.sassinessLevel) {
                        sassinessLevel = prefsResponse.data.sassinessLevel;
                    }
                } catch (err) {
                    console.warn('Could not fetch Luci preferences, using default:', err);
                }

                response = await luciApi.authenticatedChat({
                    message: currentInput || defaultMessage,
                    useRAG: true,
                    includeHistory: true,
                    imageBase64,
                    videoBase64,
                    sassinessLevel,
                });
            } else {
                // Guest user - use regular API with guest ID (no preferences)
                const userId = getUserId();
                const userRole = "guest";

                response = await luciApi.chat({
                    message: currentInput || defaultMessage,
                    userId,
                    role: userRole,
                    useRAG: true,
                    includeHistory: true,
                    imageBase64,
                    videoBase64,
                });
            }

            // Clear media after sending
            handleRemoveMedia();

            // Hide glow orb when response arrives
            setShowGlowOrb(false);

            if (response.success && response.data) {
                const assistantMessage: LuciMessage = {
                    role: "assistant",
                    content: response.data.response || response.data.message || "I'm here to help!",
                    timestamp: response.data.metadata?.timestamp || new Date().toISOString(),
                };
                setMessages((prev) => [...prev, assistantMessage]);
            } else {
                throw new Error(response.message || "Failed to get response");
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            console.error("Error chatting with Luci:", err);
            setShowGlowOrb(false);
            const errorMessage: LuciMessage = {
                role: "assistant",
                content: "I apologize, but I'm having trouble processing that right now. Could you try again?",
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            e.stopPropagation(); // Prevent form's onKeyDown from also firing
            handleSend();
        }
    };

    // Handle Enter key at form level (for when focus is on image preview or elsewhere, NOT on input)
    const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
        // Only handle if the target is NOT the input field (input has its own handler)
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT') return; // Input handles its own Enter key

        if (e.key === "Enter" && !e.shiftKey && !isLoading) {
            // Only trigger if there's content to send (text, image, or video)
            if (input.trim() || selectedImage || selectedVideo) {
                e.preventDefault();
                handleSend();
            }
        }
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
                            {/* Animated gradient border */}
                            <motion.div
                                className="absolute inset-0 rounded-3xl "
                                style={{
                                    // background: "linear-gradient(90deg, #FF6B3D, #FF8247, #FFA56B, #FF8247, #FF6B3D)",
                                    // backgroundSize: "300% 300%",
                                    // opacity: 0.8,
                                }}
                                animate={{
                                    // backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                                }}
                                transition={{
                                    duration: 5,
                                    repeat: Infinity,
                                    ease: "linear",
                                }}
                            />

                            {/* Subtle glowing effect */}
                            <motion.div
                                className="absolute inset-0 rounded-3xl "
                                style={{
                                    background: "linear-gradient(90deg, #FF6B3D, #FF8247, #FFA56B, #FF8247, #FF6B3D)",
                                    backgroundSize: "300% 300%",
                                    filter: "blur(6px)",
                                }}
                                initial={{ opacity: 0.5 }}
                                animate={{ opacity: 0.5 }}
                                exit={{ opacity: 0 }}
                                transition={{
                                    // exit: { duration: 0 }
                                }}
                            />

                            <motion.div
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{
                                    duration: 0.2,
                                    ease: [0.16, 1, 0.3, 1],
                                    // exit: { duration: 0 }
                                }}
                                className="relative flex h-[52vh] max-h-[450px] min-h-[340px] w-[calc(100vw-2rem)] sm:w-[340px] md:w-[380px] max-w-md flex-col rounded-3xl overflow-hidden shadow-2xl"
                                style={{
                                    background: "linear-gradient(180deg, #0a1628 0%, #0d1b2e 50%, #0a1628 100%)",
                                }}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                {/* Drag overlay - shows when dragging files */}
                                {isDragging && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 z-40 flex items-center justify-center rounded-3xl pointer-events-none"
                                        style={{
                                            background: "rgba(255, 107, 61, 0.1)",
                                            border: "2px dashed rgba(255, 107, 61, 0.6)",
                                        }}
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <ImageIcon className="h-12 w-12 text-tangerine" />
                                            <p className="text-sm font-medium text-tangerine">Drop your image, video, or GIF here</p>
                                        </div>
                                    </motion.div>
                                )}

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

                                {/* Main Content - Always show welcome screen */}
                                <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
                                    {/* Messages overlay - appears when there are messages */}
                                    {hasStartedChat && messages.length > 0 && (
                                        <div
                                            className="absolute inset-0 overflow-y-auto p-3 space-y-2 z-20 pt-12"
                                            style={{ overscrollBehavior: 'contain' }}
                                        >
                                            {messages.map((message, index) => (
                                                <MessageBubble key={index} message={message} />
                                            ))}
                                            {/* Show glowing orb when loading response */}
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

                                    {/* Glowing Orb - only show in center when chat hasn't started */}
                                    {!hasStartedChat && <GlowOrb />}

                                    {/* Welcome Text - only show when no messages */}
                                    {!hasStartedChat && (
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
                                            Hi! I&apos;m Luci the Oracle (pretty magical, right?). I know everything there is about Lucid Art Intelligence, whether it&apos;s uploading and tagging your artwork, understanding licensing, finding the perfect piece, or just exploring the platform. So tell me, how can I help you?
                                        </motion.h2>
                                    )}
                                </div>

                                {/* Input Field with Animated Border - Always at bottom */}
                                <div className="p-4 relative z-30">
                                    <form onSubmit={handleSend} onKeyDown={handleFormKeyDown}>
                                        {/* GIF Conversion Loading */}
                                        {isConvertingGif && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="mb-3 flex items-center gap-2 text-tangerine"
                                            >
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                                <span className="text-sm">Converting GIF to video...</span>
                                            </motion.div>
                                        )}

                                        {/* Media Preview (Image or Video) */}
                                        {(imagePreview || videoPreview) && !isConvertingGif && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="mb-3 relative inline-block"
                                            >
                                                <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-tangerine/50">
                                                    {imagePreview && (
                                                        <Image
                                                            src={imagePreview}
                                                            alt="Image preview"
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    )}
                                                    {videoPreview && (
                                                        <video
                                                            src={videoPreview}
                                                            className="w-full h-full object-cover"
                                                            controls={false}
                                                            muted
                                                            playsInline
                                                        />
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveMedia}
                                                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 hover:bg-red-600 transition-colors"
                                                    aria-label="Remove media"
                                                >
                                                    <XCircle className="h-5 w-5 text-white" />
                                                </button>
                                            </motion.div>
                                        )}

                                        <div className="relative flex items-center gap-2">
                                            {/* Hidden file input */}
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*,video/*,.gif"
                                                onChange={handleMediaSelect}
                                                className="hidden"
                                                disabled={isLoading || isConvertingGif}
                                            />

                                            {/* Media upload button */}
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isLoading || isConvertingGif}
                                                className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full bg-tangerine/20 hover:bg-tangerine/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                aria-label="Upload image, video, or GIF"
                                                title="Upload image, video, or GIF"
                                            >
                                                {isConvertingGif ? (
                                                    <Loader2 className="h-4 w-4 text-tangerine animate-spin" />
                                                ) : (
                                                    <ImageIcon className="h-4 w-4 text-tangerine" />
                                                )}
                                            </button>

                                            {/* Text input with animated border */}
                                            <div className="relative flex-1">
                                                {/* Animated border glow */}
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
                                                    placeholder={(selectedImage || selectedVideo) ? "Add a message (optional)..." : "Type your response..."}
                                                    disabled={isLoading || isConvertingGif}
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
                                                disabled={isLoading || isConvertingGif || (!input.trim() && !selectedImage && !selectedVideo)}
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

// Glowing orb component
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

            {/* Core sphere with gradient */}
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

function MessageBubble({ message }: { message: LuciMessage }) {
    const isUser = message.role === "user";

    // Debug: Log message data
    if (isUser) {
        if (message.imageUrl || message.videoUrl) {
            console.log('💬 Rendering user message WITH media:', {
                hasImageUrl: !!message.imageUrl,
                hasVideoUrl: !!message.videoUrl,
                imageUrlLength: message.imageUrl?.length,
                videoUrlLength: message.videoUrl?.length,
                content: message.content
            });
        } else {
            console.log('⚠️ Rendering user message WITHOUT media:', {
                hasImageUrl: false,
                hasVideoUrl: false,
                content: message.content,
                message: message
            });
        }
    }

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
                        // User messages: media (image or video) + text
                        <div className="flex flex-col gap-2">
                            {message.imageUrl && (
                                <div className="w-full max-w-[200px] rounded-lg overflow-hidden border-2 border-tangerine/30">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={message.imageUrl}
                                        alt="Uploaded image"
                                        className="w-full h-auto max-h-[150px] object-cover"
                                        onLoad={() => console.log('✅ Image loaded successfully')}
                                        onError={(e) => console.error('❌ Image failed to load:', e)}
                                    />
                                </div>
                            )}
                            {message.videoUrl && (
                                <div className="w-full max-w-[200px] rounded-lg overflow-hidden border-2 border-tangerine/30">
                                    <video
                                        src={message.videoUrl}
                                        className="w-full h-auto max-h-[150px] object-cover"
                                        controls
                                        playsInline
                                        onLoadedData={() => console.log('✅ Video loaded successfully')}
                                        onError={(e) => console.error('❌ Video failed to load:', e)}
                                    />
                                </div>
                            )}
                            {message.content && (
                                <p className="whitespace-pre-wrap break-words overflow-wrap-anywhere">{message.content}</p>
                            )}
                        </div>
                    ) : (
                        // Assistant messages: formatted markdown
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                // Customize rendering of elements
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

