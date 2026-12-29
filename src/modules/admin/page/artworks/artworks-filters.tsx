"use client";

import { Input } from "@/components/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React, { useState, useEffect, useRef } from "react";
import type { ColumnFiltersState, OnChangeFn } from "@tanstack/react-table";
import { Search, User } from "lucide-react";

interface Props {
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
}

export default function ArtworksFilters({ columnFilters, onColumnFiltersChange }: Props) {
    const get = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;

    // Local state for artistSearch to enable debouncing
    const [artistSearchValue, setArtistSearchValue] = useState<string>((get("artistSearch") as string) ?? "");
    const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const isInternalUpdateRef = useRef(false);

    // Sync local state with columnFilters when it changes externally (but not from our own updates)
    useEffect(() => {
        if (!isInternalUpdateRef.current) {
            const currentValue = (get("artistSearch") as string) ?? "";
            if (currentValue !== artistSearchValue) {
                setArtistSearchValue(currentValue);
            }
        }
        isInternalUpdateRef.current = false;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [columnFilters]);

    const setFilter = (id: string, value: unknown) => {
        onColumnFiltersChange((prev: ColumnFiltersState) => {
            const next = [...prev.filter((f) => f.id !== id), { id, value }];
            return next;
        });
    };

    // Debounced handler for artistSearch
    const handleArtistSearchChange = (value: string) => {
        setArtistSearchValue(value);
        isInternalUpdateRef.current = true;

        // Clear existing timeout
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }

        // Set new timeout for debounced update
        debounceTimeoutRef.current = setTimeout(() => {
            const trimmedValue = value.trim();
            setFilter("artistSearch", trimmedValue || undefined);
            isInternalUpdateRef.current = false;
        }, 500); // 500ms debounce
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div className="w-full mb-4 grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Search artworks"
                    value={(get("q") as string) ?? ""}
                    onChange={(e) => setFilter("q", e.target.value)}
                    uiSize="sm"
                    className="pl-9 rounded-full bg-paper"
                />
            </div>
            <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Search artist (email/username)"
                    value={artistSearchValue}
                    onChange={(e) => handleArtistSearchChange(e.target.value)}
                    uiSize="sm"
                    className="pl-9 rounded-full bg-paper"
                />
            </div>
            <Select value={(get("status") as string) ?? undefined} onValueChange={(v) => setFilter("status", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-full bg-paper"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                </SelectContent>
            </Select>
            <Select value={(get("orientation") as string) ?? undefined} onValueChange={(v) => setFilter("orientation", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-full bg-paper"><SelectValue placeholder="Orientation" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="square">Square</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}


