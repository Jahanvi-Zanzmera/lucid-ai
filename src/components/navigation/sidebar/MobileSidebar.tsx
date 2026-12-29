"use client";

import { useState } from "react";
import DynamicSidebar from "./sidebar";
import { Button } from "@/components/ui";
import { Menu } from "lucide-react";

interface MobileSidebarProps {
    className?: string;
}

export default function MobileSidebar({ className = "" }: MobileSidebarProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Mobile Menu Button */}
            <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(true)}
                className={`lg:hidden ${className}`}
            >
                <Menu className="h-4 w-4 mr-2" />
                Menu
            </Button>

            {/* Mobile Sidebar Overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setIsOpen(false)} />
                    <div className="fixed inset-y-0 left-0 w-80 max-w-sm">
                        <DynamicSidebar onClose={() => setIsOpen(false)} />
                    </div>
                </div>
            )}
        </>
    );
}
