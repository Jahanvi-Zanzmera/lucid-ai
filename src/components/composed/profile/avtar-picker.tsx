"use client";

import { useState } from "react";

const presetAvatars = [
    { id: "red", className: "bg-red-500" },
    { id: "green", className: "bg-green-500" },
    { id: "blue", className: "bg-blue-500" },
    { id: "purple", className: "bg-purple-500" },
    { id: "yellow", className: "bg-yellow-500" },
    { id: "pink", className: "bg-pink-500" },
    { id: "indigo", className: "bg-indigo-500" },
    { id: "teal", className: "bg-teal-500" },
];

export default function AvatarPicker({ value, onChange }: { value?: string; onChange: (id: string) => void }) {
    const [selected, setSelected] = useState<string | undefined>(value);

    const handleSelect = (id: string) => {
        setSelected(id);
        onChange(id);
    };

    return (
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 sm:gap-4">
            {presetAvatars.map((a) => (
                <button
                    key={a.id}
                    type="button"
                    onClick={() => handleSelect(a.id)}
                    className={`relative w-16 h-16 rounded-md overflow-hidden ring-2 transition-shadow ${selected === a.id ? "ring-night-sky shadow-md" : "ring-transparent hover:shadow"
                        } ${a.className} flex items-center justify-center`}
                    aria-label={`Select avatar ${a.id}`}
                >
                    <svg viewBox="0 0 100 100" className="w-10 h-10 text-white" fill="currentColor">
                        <circle cx="35" cy="40" r="8" />
                        <circle cx="65" cy="40" r="8" />
                        <path d="M30 65 Q50 80 70 65" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
                    </svg>
                </button>
            ))}
        </div>
    );
}

