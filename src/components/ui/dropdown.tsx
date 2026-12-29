"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export type DropdownProps = {
    label: string;
    items: string[];
    onSelect?: (value: string) => void;
    className?: string;
    itemClassName?: string;
};

export default function Dropdown({ label, items, onSelect, className = "", itemClassName = "" }: DropdownProps) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<string>(label);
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
            <button
                type="button"
                className={`h-full px-4 bg-paper border border-night-sky border-b-0 justify-between rounded-none text-night-sky text-base font-medium flex items-center gap-2 ${className}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((s) => !s)}
            >
                <span className="uppercase">{selected}</span>
                <Image
                    src={open ? "/icon/down_active_fill_icon.svg" : "/icon/down_dark_icon.svg"}
                    alt="toggle"
                    width={18}
                    height={15}
                />
            </button>

            {open && (
                <div
                    role="listbox"
                    className="absolute left-0 right-auto top-[calc(100%)] bg-paper border border-night-sky shadow-sm z-10 min-w-full"
                >
                    <ul className="py-2">
                        {items.map((item, idx) => (
                            <li key={`${item}-${idx}`}>
                                <button
                                    type="button"
                                    className={`w-full text-left px-4 py-2 uppercase tracking-[0.12em] text-night-sky hover:bg-night-sky/5 ${itemClassName}`}
                                    onClick={() => handleSelect(item)}
                                >
                                    {item}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}





