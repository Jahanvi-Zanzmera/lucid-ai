/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Input from "@/components/ui/input";
import TextArea from "@/components/ui/text-area";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import LuciChat from "@/components/composed/luci/luci-chat";

interface Project {
    id: string;
    title: string;
}

interface FormFieldsProps {
    title: string;
    description: string;
    toolsUsed: string;
    selectedProject?: string;
    projects: Project[];
    projectsLoading: boolean;
    onTitleChange: (value: string) => void;
    onDescriptionChange: (value: string) => void;
    onToolsUsedChange: (value: string) => void;
    onProjectChange: (value: string | undefined) => void;
    onCreateProjectClick?: () => void;
    titleError?: string;
    descriptionError?: string;
    showApplyToAllCheckbox?: boolean;
    applyToAllChecked?: boolean;
    onApplyToAllChange?: (checked: boolean) => void;
    isSingleAssetUpdate?: boolean;
    totalAssets?: number;
    artworkId?: string;
    // Additional form state for preservation
    selectedCategories?: string[];
    selectedStyles?: string[];
    selectedModels?: string[];
    selectedOrientation?: string | null;
    selectedLicense?: string[];
    selectedFileSize?: string | null;
    realPersonTalent?: string;
    files?: File[];
    buttons?: React.ReactNode;
}

// Help popup component with zoom animation from chatbot icon position
function HelpPopup({
    isVisible,
    onClose,
    onStartChat
}: {
    isVisible: boolean;
    onClose: () => void;
    onStartChat: () => void;
}) {
    // Chatbot icon position (bottom-right corner, same as LuciButton)
    // LuciButton is at: fixed bottom-6 right-6, size: h-14 w-14 (56px)
    const chatbotIconX = typeof window !== 'undefined' ? window.innerWidth - 24 - 28 : 0; // right-6 (24px) + half width (28px)
    const chatbotIconY = typeof window !== 'undefined' ? window.innerHeight - 24 - 28 : 0; // bottom-6 (24px) + half height (28px)

    // Final position (right, upper third)
    const finalX = typeof window !== 'undefined' ? window.innerWidth - 320 : 0; // right-8 with max-w-xs (~280px)
    const finalY = typeof window !== 'undefined' ? window.innerHeight / 3 - 150 : 0; // upper third vertically (approx popup height 300px)

    // Starting position offset from final position (from chatbot icon)
    const startOffsetX = chatbotIconX - finalX;
    const startOffsetY = chatbotIconY - finalY;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{
                        opacity: 0,
                        scale: 0.2,
                        x: startOffsetX,
                        y: startOffsetY,
                        boxShadow: "0 0 0px rgba(255, 138, 76, 0)"
                    }}
                    animate={{
                        opacity: 1,
                        scale: 1,
                        x: 0,
                        y: 0,
                        boxShadow: [
                            "0 0 30px rgba(255, 138, 76, 0.5)",
                            "0 0 50px rgba(255, 138, 76, 0.7)",
                            "0 0 30px rgba(255, 138, 76, 0.5)"
                        ]
                    }}
                    exit={{
                        opacity: 0,
                        scale: 0.2,
                        x: startOffsetX,
                        y: startOffsetY,
                        boxShadow: "0 0 0px rgba(255, 138, 76, 0)"
                    }}
                    transition={{
                        type: "spring",
                        stiffness: 80,
                        damping: 18,
                        duration: 1.2,
                        boxShadow: {
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }
                    }}
                    className="fixed right-8 top-1/3 -translate-y-1/2 z-50 bg-night-sky rounded-2xl border border-tangerine/30 p-6 max-w-xs"
                >
                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>

                    {/* Luci icon */}
                    <div className="flex justify-center mb-4">
                        <motion.div
                            animate={{
                                rotate: [0, 10, -10, 0]
                            }}
                            transition={{
                                rotate: { duration: 2, repeat: Infinity, repeatDelay: 2 }
                            }}
                            className="w-16 h-16 rounded-full flex items-center justify-center"
                            style={{ boxShadow: 'none' }}
                        >
                            <img
                                src="/img/luci.svg"
                                alt="Luci"
                                className="w-14 h-14 object-contain"
                                style={{ filter: 'drop-shadow(none)', boxShadow: 'none' }}
                            />
                        </motion.div>
                    </div>

                    {/* Text */}
                    <p className="text-center text-white text-sm font-montserrat leading-relaxed mb-5">
                        Not to be nosey, but do you need some help?
                    </p>

                    {/* Start button */}
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={onStartChat}
                        className="w-full py-3 px-6 bg-tangerine text-white font-montserrat font-medium text-sm rounded-full shadow-md hover:bg-tangerine/90 transition-colors"
                    >
                        Yes
                    </motion.button>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export function FormFields({
    title,
    description,
    toolsUsed,
    selectedProject,
    projects,
    projectsLoading,
    onTitleChange,
    onDescriptionChange,
    onToolsUsedChange,
    onProjectChange,
    onCreateProjectClick,
    titleError,
    descriptionError,
    showApplyToAllCheckbox = false,
    applyToAllChecked = false,
    onApplyToAllChange,
    isSingleAssetUpdate = false,
    totalAssets = 0,
    artworkId,
    selectedCategories = [],
    selectedStyles = [],
    selectedModels = [],
    selectedOrientation = null,
    selectedLicense = [],
    selectedFileSize = null,
    realPersonTalent = "",
    files = [],
    buttons
}: FormFieldsProps) {
    // State for help popup
    const [showHelpPopup, setShowHelpPopup] = useState(false);
    const [isLuciChatOpen, setIsLuciChatOpen] = useState(false);
    const [focusedField, setFocusedField] = useState<'title' | 'description' | null>(null);
    const helpTimerRef = useRef<NodeJS.Timeout | null>(null);
    const titleInputRef = useRef<HTMLInputElement>(null);
    const descriptionInputRef = useRef<HTMLTextAreaElement>(null);
    const lastTypedTimeRef = useRef<number>(0);
    const hasUserTypedRef = useRef<boolean>(false);
    const focusedFieldRef = useRef<'title' | 'description' | null>(null);
    const popupShownCountRef = useRef<number>(0); // Track popup appearances (max 1)

    // Clear timer helper
    const clearHelpTimer = useCallback(() => {
        if (helpTimerRef.current) {
            clearTimeout(helpTimerRef.current);
            helpTimerRef.current = null;
        }
    }, []);

    // Start timer for help popup
    const startHelpTimer = useCallback(() => {
        clearHelpTimer();

        // Don't show if already shown 1 time
        if (popupShownCountRef.current >= 1) {
            return;
        }

        // Use 8 minutes if user has typed before, otherwise 5 seconds for first time
        const delay = hasUserTypedRef.current ? 480000 : 5000; // 8 minutes or 5 seconds
        helpTimerRef.current = setTimeout(() => {
            // Only show popup if enough time has passed since last typing and field is still focused
            const timeSinceLastType = Date.now() - lastTypedTimeRef.current;
            const requiredTime = hasUserTypedRef.current ? 479000 : 4900; // 8 minutes or ~5 seconds
            if (timeSinceLastType >= requiredTime && focusedFieldRef.current && popupShownCountRef.current < 1) {
                setShowHelpPopup(true);
                popupShownCountRef.current += 1; // Increment counter
            }
        }, delay);
    }, [clearHelpTimer]);

    // Handle focus on title or description
    const handleFieldFocus = useCallback((field: 'title' | 'description', event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFocusedField(field);
        focusedFieldRef.current = field;
        lastTypedTimeRef.current = Date.now();
        // Start timer when user focuses on input - popup will show after they stop typing
        startHelpTimer();
    }, [startHelpTimer]);

    // Handle blur (unfocus)
    const handleFieldBlur = useCallback(() => {
        // Don't immediately clear - give a small delay to allow popup interaction
        setTimeout(() => {
            if (!showHelpPopup) {
                setFocusedField(null);
                focusedFieldRef.current = null;
                clearHelpTimer();
            }
        }, 100);
    }, [clearHelpTimer, showHelpPopup]);

    // Handle typing - reset timer
    const handleTyping = useCallback(() => {
        lastTypedTimeRef.current = Date.now();
        hasUserTypedRef.current = true; // Mark that user has typed
        setShowHelpPopup(false);
        if (focusedFieldRef.current) {
            startHelpTimer();
        }
    }, [startHelpTimer]);

    // Handle popup close
    const handleClosePopup = useCallback(() => {
        setShowHelpPopup(false);
        clearHelpTimer();
    }, [clearHelpTimer]);

    // Handle start chat
    const handleStartChat = useCallback(() => {
        setShowHelpPopup(false);
        setIsLuciChatOpen(true);
        clearHelpTimer();
    }, [clearHelpTimer]);

    // NOTE: First popup is now triggered when user focuses on input field (see handleFieldFocus)
    // Removed auto-popup on mount - now only shows when user clicks input

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            clearHelpTimer();
        };
    }, [clearHelpTimer]);

    // Enhanced change handlers that also track typing
    const handleTitleChangeWithTracking = useCallback((value: string) => {
        handleTyping();
        onTitleChange(value);
    }, [handleTyping, onTitleChange]);

    const handleDescriptionChangeWithTracking = useCallback((value: string) => {
        handleTyping();
        onDescriptionChange(value);
    }, [handleTyping, onDescriptionChange]);

    return (
        <>
            {/* Help Popup */}
            <HelpPopup
                isVisible={showHelpPopup}
                onClose={handleClosePopup}
                onStartChat={handleStartChat}
            />

            {/* Luci Chat */}
            <LuciChat isOpen={isLuciChatOpen} onClose={() => setIsLuciChatOpen(false)} />

            {isSingleAssetUpdate && (
                <div className="col-span-2 p-3 space-y-2">
                    <p className="text-xs text-night-sky">
                        <strong>Note:</strong> All metadata fields (title, description, license, orientation, categories, style, model, file size, project, and tools used) apply to the entire artwork (all {totalAssets} assets).
                        To change them, you need to update the full artwork.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            // Remove assetIndex from URL when updating full artwork
                            window.location.href = `/artist/upload?id=${artworkId}`;
                        }}
                        className="text-xs text-tangerine underline hover:text-tangerine/80"
                    >
                        Update Full Artwork
                    </button>
                </div>
            )}

            {/* Row 1: Title of Work and Add To Project */}
            {/* Title - order-1 on mobile */}
            <div className={`order-1 md:order-none mb-6 md:mb-0 ${isSingleAssetUpdate ? 'opacity-60 pointer-events-none' : ''}`}>
                <p className="text-base mb-2 text-black">Title of Work</p>
                <Input
                    ref={titleInputRef}
                    value={title}
                    onChange={(e) => handleTitleChangeWithTracking(e.target.value)}
                    onFocus={(e) => handleFieldFocus('title', e)}
                    onBlur={handleFieldBlur}
                    placeholder="Enter title"
                    hasError={!!titleError}
                    rounded="md"
                    disabled={isSingleAssetUpdate}
                    className={isSingleAssetUpdate ? "bg-gray-100 cursor-not-allowed" : ""}
                />
                {titleError && (
                    <p className="text-xs text-red-500 mt-1">{titleError}</p>
                )}
            </div>

            {/* Add To Project - order-3 on mobile */}
            <div className={`order-3 md:order-none mb-6 md:mb-0 ${isSingleAssetUpdate ? 'opacity-60 pointer-events-none' : ''}`}>
                <p className="text-base mb-2 text-black">Add To Project</p>
                {projectsLoading ? (
                    <div className="w-full border border-tangerine py-2 px-4 text-xs text-night-sky/80 bg-paper">
                        Loading projects...
                    </div>
                ) : (
                    <div className="space-y-2">
                        <Select
                            value={selectedProject || ""}
                            onValueChange={(value) => onProjectChange(value || undefined)}
                            disabled={isSingleAssetUpdate || !projects || projects.length === 0}
                        >
                            <SelectTrigger className="w-full border border-tangerine py-6 px-4 text-xs text-night-sky/80 bg-paper focus:ring-2 focus:ring-tangerine/20">
                                <SelectValue placeholder={projects && projects.length > 0 ? "Select project..." : "No projects available"} />
                            </SelectTrigger>
                            <SelectContent>
                                {projects && projects.length > 0 && projects.map((project) => (
                                    <SelectItem key={project.id} value={project.id}>
                                        {project.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <button
                            type="button"
                            onClick={() => {
                                if (onCreateProjectClick) {
                                    onCreateProjectClick();
                                }
                            }}
                            disabled={isSingleAssetUpdate}
                            className={`text-tangerine hover:text-tangerine/80 text-xs underline ${isSingleAssetUpdate ? 'pointer-events-none cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                        >
                            New project
                        </button>
                    </div>
                )}
            </div>

            {/* Row 2: Vision for Work and Tools Used */}
            {/* Vision - order-2 on mobile */}
            <div className={`order-2 md:order-none mb-6 md:mb-0 ${isSingleAssetUpdate ? 'opacity-60 pointer-events-none' : ''}`}>
                <p className="text-base mb-2 text-black">Vision for Work</p>
                <TextArea
                    ref={descriptionInputRef}
                    value={description}
                    onChange={(e) => handleDescriptionChangeWithTracking(e.target.value)}
                    onFocus={(e) => handleFieldFocus('description', e)}
                    onBlur={handleFieldBlur}
                    placeholder="Write your vision for this piece "
                    rows={4}
                    hasError={!!descriptionError}
                    disabled={isSingleAssetUpdate}
                    className={isSingleAssetUpdate ? "bg-gray-100 cursor-not-allowed" : ""}
                />
                {descriptionError && (
                    <p className="text-xs text-red-500 mt-1">{descriptionError}</p>
                )}
            </div>

            {/* Tools Used - order-4 on mobile */}
            <div className={`order-4 md:order-none mb-6 md:mb-0 ${isSingleAssetUpdate ? 'opacity-60 pointer-events-none' : ''}`}>
                <p className="text-base mb-2 text-black">Tools Used</p>
                <TextArea
                    value={toolsUsed}
                    onChange={(e) => onToolsUsedChange(e.target.value)}
                    placeholder="What AI or traditional tools did you use to make this piece of work"
                    rows={4}
                    disabled={isSingleAssetUpdate}
                    className={isSingleAssetUpdate ? "bg-gray-100 cursor-not-allowed" : ""}
                />
            </div>

            {/* Apply to all checkbox */}
            {showApplyToAllCheckbox && (
                <div className="col-span-2 mt-4">
                    <Checkbox
                        id="apply-to-all-uploads"
                        label="Apply settings to all uploads"
                        checked={applyToAllChecked}
                        onChange={(e) => onApplyToAllChange?.(e.target.checked)}
                    />
                </div>
            )}

            {/* Desktop: Terms text and buttons together */}
            {buttons && (
                <div className="col-span-2 flex items-center justify-between gap-4 mt-2">
                    <p className="text-[14px] text-night-sky/40 max-w-2xl">
                        By uploading you confirm that your content does not violate our Terms of Service and that you have all the necessary rights to the content
                    </p>
                    <div className="flex items-center gap-3 flex-shrink-0">
                        {buttons}
                    </div>
                </div>
            )}
        </>
    );
}


