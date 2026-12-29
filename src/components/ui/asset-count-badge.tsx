"use client";

import { Image as ImageIcon } from "lucide-react";

interface AssetCountBadgeProps {
    count: number;
    className?: string;
}

export function AssetCountBadge({ count, className = "" }: AssetCountBadgeProps) {
    if (count <= 1) return null;

    return (
        <div
            className={`absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1 z-20 ${className}`}
        >
            <ImageIcon className="w-3 h-3" />
            <span>{count}</span>
        </div>
    );
}

