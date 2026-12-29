"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/utils/cn";

export interface ExpandableDropdownProps {
    label: string;
    items?: string[];
    onSelect?: (value: string) => void;
    className?: string;
    expandable?: boolean;
    defaultValue?: string;
    showPlusIcon?: boolean;
}

export default function ExpandableDropdown({
    label,
    items = [],
    onSelect,
    className = "",
    expandable = true,
    defaultValue,
    showPlusIcon = true
}: ExpandableDropdownProps) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<string | undefined>(defaultValue);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        window.addEventListener("mousedown", handleClickOutside);
        return () => window.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleSelect(value: string) {
        setSelected(value);
        setOpen(false);
        onSelect?.(value);
    }

    return (
        <div ref={containerRef} className="relative">
            <div className="flex items-center justify-between">
                <h3 className="text-night-sky text-sm font-medium">{label}</h3>
                {showPlusIcon && expandable && (
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="w-5 h-5 flex items-center justify-center"
                    >
                        <Image
                            src={open ? "/icon/minus_icon.svg" : "/icon/plus_icon.svg"}
                            alt={open ? "Collapse" : "Expand"}
                            width={14}
                            height={14}
                            style={{ width: "auto", height: "auto" }}
                        />
                    </button>
                )}
            </div>

            {expandable && (
                <>
                    {open && (
                        <div className="mt-2 border-t border-night-sky/10 pt-2">
                            {items.map((item, idx) => (
                                <div
                                    key={`${item}-${idx}`}
                                    className="py-1 flex items-center"
                                >
                                    <div className="w-4 h-4 border border-night-sky/60 flex items-center justify-center mr-2">
                                        {selected === item && (
                                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect width="10" height="10" fill="#FF5C35" />
                                            </svg>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        className="text-left text-xs tracking-[0.12em] text-night-sky"
                                        onClick={() => handleSelect(item)}
                                    >
                                        {item}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {!expandable && (
                <div className={cn(
                    "mt-2 border border-tangerine rounded-full py-2 px-4 flex items-center justify-between cursor-pointer",
                    className
                )} onClick={() => setOpen(!open)}>
                    <span className="text-xs text-night-sky/80">{selected || "Select..."}</span>
                    <Image
                        src="/icon/down_dark_icon.svg"
                        alt="toggle"
                        width={12}
                        height={8}
                    />

                    {open && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-paper border border-night-sky/10 rounded-md shadow-sm z-10">
                            {items.map((item, idx) => (
                                <div
                                    key={`${item}-${idx}`}
                                    className="px-4 py-2 hover:bg-night-sky/5 cursor-pointer text-xs"
                                    onClick={() => handleSelect(item)}
                                >
                                    {item}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
