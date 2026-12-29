"use client";

import { Input } from "@/components/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";
import type { ColumnFiltersState, OnChangeFn } from "@tanstack/react-table";
import { Search } from "lucide-react";

interface Props {
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
}

export default function NotificationHistoryFilters({ columnFilters, onColumnFiltersChange }: Props) {
    const get = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;

    const setFilter = (id: string, value: unknown) => {
        onColumnFiltersChange((prev: ColumnFiltersState) => {
            const next = [...prev.filter((f) => f.id !== id), { id, value }];
            return next;
        });
    };

    return (
        <div className="w-full mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Search messages"
                    value={(get("search") as string) ?? ""}
                    onChange={(e) => setFilter("search", e.target.value)}
                    uiSize="sm"
                    className="pl-9 rounded-full bg-paper"
                />
            </div>
            <Select
                value={(get("type") as string) ?? "all"}
                onValueChange={(v) => setFilter("type", v === "all" ? undefined : v)}
            >
                <SelectTrigger className="rounded-full bg-paper">
                    <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="sale">Sale</SelectItem>
                    <SelectItem value="payout">Payout</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                </SelectContent>
            </Select>
            <Select
                value={(get("read") as string) ?? "all"}
                onValueChange={(v) => setFilter("read", v === "all" ? undefined : v === "true")}
            >
                <SelectTrigger className="rounded-full bg-paper">
                    <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="true">Read</SelectItem>
                    <SelectItem value="false">Unread</SelectItem>
                </SelectContent>
            </Select>
            <Select
                value={(get("limit") as string) ?? "50"}
                onValueChange={(v) => setFilter("limit", Number(v))}
            >
                <SelectTrigger className="rounded-full bg-paper">
                    <SelectValue placeholder="Per Page" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}

