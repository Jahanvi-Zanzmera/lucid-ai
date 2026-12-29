"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
    return (
        <Button
            variant="ghost"
            size="sm"
            className="group"
            onClick={() => window.history.back()}
        >
            <ArrowLeft className="mr-2 h-5 w-5 group-hover:translate-x-[-4px] transition-transform" />
            Go Back
        </Button>
    );
}

