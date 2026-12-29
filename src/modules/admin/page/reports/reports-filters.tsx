"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";
import type { ColumnFiltersState, OnChangeFn } from "@tanstack/react-table";

interface Props {
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
}

export default function ReportsFilters({ columnFilters, onColumnFiltersChange }: Props) {
    const get = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;

    const setFilter = (id: string, value: unknown) => {
        onColumnFiltersChange((prev: ColumnFiltersState) => {
            const next = [...prev.filter((f) => f.id !== id), { id, value }];
            return next;
        });
    };

    return (
        <div className="w-full mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <Select value={(get("status") as string) ?? undefined} onValueChange={(v) => setFilter("status", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-full bg-paper"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                </SelectContent>
            </Select>
            <Select value={(get("reason") as string) ?? undefined} onValueChange={(v) => setFilter("reason", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-full bg-paper"><SelectValue placeholder="Reason" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All Reasons</SelectItem>
                    <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                    <SelectItem value="copyright">Copyright Infringement</SelectItem>
                    <SelectItem value="spam">Spam or Misleading</SelectItem>
                    <SelectItem value="violence">Violence or Harmful</SelectItem>
                    <SelectItem value="nudity">Nudity or Sexual Content</SelectItem>
                    <SelectItem value="hate_speech">Hate Speech</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}

