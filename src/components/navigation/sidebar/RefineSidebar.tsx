/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    sortByOptions,
    orientationOptions,
    licenseTypeOptions,
    categoryOptions,
    styleOptions,
    modelOptions,
    getIdByLabel,
    getLabelById,
    type OptionItem
} from "@/constants/options-preset";
// import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";

type SectionId =
    | "sortBy"
    | "orientation"
    | "licenseType"
    | "categories"
    | "style"
    | "mood"
    | "model";

const sections: { id: SectionId; label: string; options: OptionItem[] }[] = [
    { id: "sortBy", label: "Sort By", options: sortByOptions },
    { id: "orientation", label: "Orientation", options: orientationOptions },
    { id: "licenseType", label: "License Type", options: licenseTypeOptions },
    { id: "categories", label: "Categories", options: categoryOptions },
    { id: "style", label: "Style", options: styleOptions },
    { id: "model", label: "Model", options: modelOptions },
    // { id: "mood", label: "Mood", options: moodOptions },
];

export interface FilterValues {
    sortBy?: string;
    orientation?: string[];
    licenseType?: string[];
    categories?: string[];
    style?: string[];
    mood?: string[];
    model?: string[];
    mediaType?: string; // 'all media' | 'images' | 'videos' | 'gifs'
}

interface RefineSidebarProps {
    onFilterChange?: (filters: FilterValues) => void;
    onClose?: () => void;
    initialFilters?: FilterValues;
    resetKey?: number;
    isOpen?: boolean;
}

export default function RefineSidebar({ onFilterChange, onClose, initialFilters, resetKey, isOpen = true }: RefineSidebarProps) {
    // DISABLED: Body scroll lock was preventing sidebar scrolling on mobile
    // useBodyScrollLock(isOpen, { mobileOnly: true, breakpoint: 1024 });

    // Stop Lenis when sidebar is open on mobile to allow native scrolling
    useEffect(() => {
        const isMobile = window.innerWidth < 1024;
        if (isMobile && isOpen) {
            // Stop Lenis
            const lenisInstance = (window as any).lenis;
            if (lenisInstance) {
                lenisInstance.stop();
            }
        } else {
            // Start Lenis
            const lenisInstance = (window as any).lenis;
            if (lenisInstance) {
                lenisInstance.start();
            }
        }

        return () => {
            // Always restart Lenis on unmount
            const lenisInstance = (window as any).lenis;
            if (lenisInstance) {
                lenisInstance.start();
            }
        };
    }, [isOpen]);

    const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>(() => {
        // Initialize with sections closed unless they have active filters
        return {
            sortBy: !!initialFilters?.sortBy,
            orientation: (initialFilters?.orientation?.length ?? 0) > 0,
            licenseType: (initialFilters?.licenseType?.length ?? 0) > 0,
            categories: (initialFilters?.categories?.length ?? 0) > 0,
            style: (initialFilters?.style?.length ?? 0) > 0,
            mood: (initialFilters?.mood?.length ?? 0) > 0,
            model: (initialFilters?.model?.length ?? 0) > 0,
        };
    });

    const [selected, setSelected] = useState<Record<SectionId, Set<string>>>(() => {
        // Convert orientation labels to IDs for internal storage
        const orientationIds = initialFilters?.orientation?.map(label =>
            getIdByLabel(orientationOptions, label)
        ) || [];

        const initial: Record<SectionId, Set<string>> = {
            sortBy: new Set(initialFilters?.sortBy ? [initialFilters.sortBy] : []),
            orientation: new Set(orientationIds),
            licenseType: new Set(initialFilters?.licenseType || []),
            categories: new Set(initialFilters?.categories || []),
            style: new Set(initialFilters?.style || []),
            mood: new Set(initialFilters?.mood || []),
            model: new Set(initialFilters?.model || []),
        };
        return initial;
    });

    // Track previous resetKey to detect changes
    const prevResetKeyRef = useRef<number | undefined>(resetKey);
    // Track if this is the first render to prevent calling onFilterChange on mount
    const isFirstRenderRef = useRef(true);
    // Track initial filters to compare against current state
    const initialFiltersRef = useRef<FilterValues | undefined>(initialFilters);

    // Update initialFiltersRef when initialFilters changes
    useEffect(() => {
        initialFiltersRef.current = initialFilters;
    }, [initialFilters]);

    // Sync with initialFilters when resetKey changes (when filters are cleared externally)
    useEffect(() => {
        if (resetKey !== undefined && resetKey !== prevResetKeyRef.current && resetKey > 0) {
            prevResetKeyRef.current = resetKey;

            // Convert orientation labels to IDs
            const orientationIds = initialFilters?.orientation?.map(label =>
                getIdByLabel(orientationOptions, label)
            ) || [];

            setSelected({
                sortBy: new Set(initialFilters?.sortBy ? [initialFilters.sortBy] : []),
                orientation: new Set(orientationIds),
                licenseType: new Set(initialFilters?.licenseType || []),
                categories: new Set(initialFilters?.categories || []),
                style: new Set(initialFilters?.style || []),
                mood: new Set(initialFilters?.mood || []),
                model: new Set(initialFilters?.model || []),
            });
        }
    }, [resetKey, initialFilters]);

    // Sync selected state with initialFilters when they change after mount (e.g., on page refresh)
    // This ensures categories from URL are properly reflected in the sidebar
    const prevInitialFiltersRef = useRef<FilterValues | undefined>(initialFilters);
    useEffect(() => {
        // Only sync if initialFilters actually changed and we're past the first render
        if (!isFirstRenderRef.current && initialFilters !== prevInitialFiltersRef.current) {
            const prevInitial = prevInitialFiltersRef.current;
            const hasChanged =
                initialFilters?.sortBy !== prevInitial?.sortBy ||
                JSON.stringify(initialFilters?.categories?.sort()) !== JSON.stringify(prevInitial?.categories?.sort()) ||
                JSON.stringify(initialFilters?.style?.sort()) !== JSON.stringify(prevInitial?.style?.sort()) ||
                JSON.stringify(initialFilters?.mood?.sort()) !== JSON.stringify(prevInitial?.mood?.sort()) ||
                JSON.stringify(initialFilters?.orientation?.sort()) !== JSON.stringify(prevInitial?.orientation?.sort()) ||
                JSON.stringify(initialFilters?.licenseType?.sort()) !== JSON.stringify(prevInitial?.licenseType?.sort()) ||
                JSON.stringify(initialFilters?.model?.sort()) !== JSON.stringify(prevInitial?.model?.sort());

            if (hasChanged) {
                // Convert orientation labels to IDs
                const orientationIds = initialFilters?.orientation?.map(label =>
                    getIdByLabel(orientationOptions, label)
                ) || [];

                setSelected({
                    sortBy: new Set(initialFilters?.sortBy ? [initialFilters.sortBy] : []),
                    orientation: new Set(orientationIds),
                    licenseType: new Set(initialFilters?.licenseType || []),
                    categories: new Set(initialFilters?.categories || []),
                    style: new Set(initialFilters?.style || []),
                    mood: new Set(initialFilters?.mood || []),
                    model: new Set(initialFilters?.model || []),
                });

                // Automatically open sections that have newly active filters
                setOpenSections(prev => ({
                    ...prev,
                    sortBy: prev.sortBy || !!initialFilters?.sortBy,
                    orientation: prev.orientation || (initialFilters?.orientation?.length ?? 0) > 0,
                    licenseType: prev.licenseType || (initialFilters?.licenseType?.length ?? 0) > 0,
                    categories: prev.categories || (initialFilters?.categories?.length ?? 0) > 0,
                    style: prev.style || (initialFilters?.style?.length ?? 0) > 0,
                    mood: prev.mood || (initialFilters?.mood?.length ?? 0) > 0,
                    model: prev.model || (initialFilters?.model?.length ?? 0) > 0,
                }));
                prevInitialFiltersRef.current = initialFilters;
            }
        } else if (isFirstRenderRef.current) {
            prevInitialFiltersRef.current = initialFilters;
        }
    }, [initialFilters]);

    function toggleSection(id: SectionId) {
        setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    function toggleOption(sectionId: SectionId, optionId: string) {
        setSelected((prev) => {
            const currentForSection = prev[sectionId] ?? new Set<string>();
            const nextSet = new Set<string>(currentForSection);

            // For sortBy, only allow one selection
            if (sectionId === 'sortBy') {
                nextSet.clear();
                nextSet.add(optionId);
            } else {
                if (nextSet.has(optionId)) {
                    nextSet.delete(optionId);
                } else {
                    nextSet.add(optionId);
                }
            }

            return { ...prev, [sectionId]: nextSet };
        });
    }

    // Check if any filters are applied
    const hasActiveFilters = useMemo(() => {
        return (
            selected.sortBy.size > 0 ||
            selected.orientation.size > 0 ||
            selected.licenseType.size > 0 ||
            selected.categories.size > 0 ||
            selected.style.size > 0 ||
            selected.mood.size > 0 ||
            selected.model.size > 0
        );
    }, [selected]);

    // Notify parent when filters change (with debouncing to prevent multiple rapid calls)
    useEffect(() => {
        if (!onFilterChange) return;

        // Convert orientation ids to labels (database stores label values like "Landscape - 16:9")
        const orientationLabels = Array.from(selected.orientation).map(
            id => getLabelById(orientationOptions, id)
        );

        const filters: FilterValues = {
            sortBy: Array.from(selected.sortBy)[0], // Only one sort option
            orientation: orientationLabels,
            licenseType: Array.from(selected.licenseType),
            categories: Array.from(selected.categories),
            style: Array.from(selected.style),
            mood: Array.from(selected.mood),
            model: Array.from(selected.model),
        };

        // Always check if current filters match initial filters - if so, don't call onFilterChange
        // This prevents overwriting filters from URL on mount/refresh
        const initial = initialFiltersRef.current;
        const matchesInitial =
            filters.sortBy === initial?.sortBy &&
            JSON.stringify(filters.orientation?.sort()) === JSON.stringify(initial?.orientation?.sort()) &&
            JSON.stringify(filters.licenseType?.sort()) === JSON.stringify(initial?.licenseType?.sort()) &&
            JSON.stringify(filters.categories?.sort()) === JSON.stringify(initial?.categories?.sort()) &&
            JSON.stringify(filters.style?.sort()) === JSON.stringify(initial?.style?.sort()) &&
            JSON.stringify(filters.mood?.sort()) === JSON.stringify(initial?.mood?.sort()) &&
            JSON.stringify(filters.model?.sort()) === JSON.stringify(initial?.model?.sort());

        if (matchesInitial) {
            // Update the ref on first render to mark it as done
            if (isFirstRenderRef.current) {
                isFirstRenderRef.current = false;
            }
            return;
        }

        // Mark first render as done if we're going to call onFilterChange
        if (isFirstRenderRef.current) {
            isFirstRenderRef.current = false;
        }

        // Debounce filter changes to prevent multiple rapid API calls
        const timeoutId = setTimeout(() => {
            onFilterChange(filters);
        }, 150); // 150ms debounce (reduced from 300ms)

        return () => clearTimeout(timeoutId);
    }, [selected, onFilterChange]);

    const clearFilters = () => {
        // Only clear if there are actually filters to clear
        if (!hasActiveFilters) return;

        // Clear all filters
        const emptyFilters: Record<SectionId, Set<string>> = {
            sortBy: new Set<string>(),
            orientation: new Set<string>(),
            licenseType: new Set<string>(),
            categories: new Set<string>(),
            style: new Set<string>(),
            mood: new Set<string>(),
            model: new Set<string>(),
        };

        setSelected(emptyFilters);

        // Close all sections
        setOpenSections({
            sortBy: false,
            orientation: false,
            licenseType: false,
            categories: false,
            style: false,
            mood: false,
            model: false,
        });

        // Immediately notify parent to prevent stale filters
        if (onFilterChange) {
            onFilterChange({});
        }
    };

    return (
        <aside
            className="w-[284px] bg-night-sky text-paper h-screen transition-transform duration-300 ease-in-out relative"
        >
            {/* Fixed Header */}
            <div className="px-6 bg-night-sky">
                <div className="flex items-center justify-between min-h-[56px] md:min-h-[64px]">
                    <h2 className="tracking-[0.2em] text-keylime text-base font-subheader cursor-pointer flex items-center" aria-label="Show sidebar" onClick={onClose}>REFINE</h2>
                    {onClose ? (
                        <button onClick={onClose} aria-label="Collapse sidebar" className="flex items-center justify-center">
                            <Image
                                src="/icon/down_light_keylime_icon.svg"
                                alt="collapse sidebar"
                                width={18}
                                height={15}
                            />
                        </button>
                    ) : (
                        <Link href="#" aria-label="Back" className="flex items-center justify-center">
                            <Image src="/icon/down_light_keylime_icon.svg" alt="back" width={18} height={15} />
                        </Link>
                    )}
                </div>
                <div className="block h-px bg-paper -mx-6" />
            </div>

            {/* Scrollable Content - Absolutely positioned to fill remaining space */}
            <div 
                className="absolute top-[57px] md:top-[65px] bottom-0 left-0 right-0 overflow-y-auto overscroll-contain touch-pan-y px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none"
                data-lenis-prevent
            >
                {/* Clear Filters Button - Only show when filters are applied */}
                {hasActiveFilters && (
                    <button
                        onClick={clearFilters}
                        className="mt-4 w-full text-sm text-paper/70 hover:text-paper transition-colors text-left"
                    >
                        Clear all filters
                    </button>
                )}

                <nav className="mt-5 pb-8">
                    <ul className="space-y-6">
                        {sections.map((s) => {
                            const isOpen = openSections[s.id];
                            return (
                                <li key={s.id}>
                                    <button
                                        type="button"
                                        className="w-full flex items-center justify-between text-base text-paper "
                                        onClick={() => toggleSection(s.id)}
                                        aria-expanded={isOpen}
                                        aria-controls={`${s.id}-panel`}
                                    >
                                        <span>{s.label}</span>
                                        <motion.div
                                            animate={{ rotate: isOpen ? 0 : 0 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            {isOpen ? (
                                                <Image
                                                    src="/icon/minus_icon.svg"
                                                    alt="collapse"
                                                    width={18}
                                                    height={18}
                                                    style={{ width: "auto", height: "auto" }}
                                                />
                                            ) : (
                                                <Image
                                                    src="/icon/plus_icon.svg"
                                                    alt="expand"
                                                    width={18}
                                                    height={18}
                                                    style={{ width: "auto", height: "auto" }}
                                                />
                                            )}

                                        </motion.div>
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                id={`${s.id}-panel`}
                                                className="mt-4 overflow-hidden"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                                            >
                                                <ul className="space-y-3">
                                                    {s.options.map((opt) => {
                                                        const checked = selected[s.id]?.has(opt.id) ?? false;
                                                        return (
                                                            <motion.li
                                                                key={opt.id}
                                                                className="flex items-center justify-between font-montserra text-white text-sm"
                                                                initial={{ opacity: 0, x: -10 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                transition={{ duration: 0.2, delay: 0.1 }}
                                                            >
                                                                <span className="text-sm tracking-[0.02em]">{opt.label}</span>
                                                                <input
                                                                    type="checkbox"
                                                                    className="h-4 w-4 rounded-[3px] border border-tangerine appearance-none bg-transparent cursor-pointer bg-no-repeat bg-center [background-size:14px_14px] checked:bg-tangerine checked:bg-[url('/icon/check_icon.svg')]"
                                                                    aria-label={opt.label}
                                                                    checked={checked}
                                                                    onChange={() => toggleOption(s.id, opt.id)}
                                                                />
                                                            </motion.li>
                                                        );
                                                    })}
                                                </ul>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                    <div className="my-5 h-px w-full bg-paper" />
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>
        </aside>
    );
}
