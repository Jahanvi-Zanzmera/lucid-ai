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

export default function LicensesFilters({ columnFilters, onColumnFiltersChange }: Props) {
    const get = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;

    const setFilter = (id: string, value: unknown) => {
        onColumnFiltersChange((prev: ColumnFiltersState) => {
            const next = [...prev.filter((f) => f.id !== id), { id, value }];
            return next;
        });
    };

    return (
        <div className="w-full mb-4 grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Search assignments"
                    value={(get("q") as string) ?? ""}
                    onChange={(e) => setFilter("q", e.target.value)}
                    uiSize="sm"
                    className="pl-9 bg-paper"
                    rounded="md"
                />
            </div>
            <Select value={(get("status") as string) ?? undefined} onValueChange={(v) => setFilter("status", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-md bg-paper"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="revoked">Revoked</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
            </Select>
            <Select value={(get("licenseType") as string) ?? undefined} onValueChange={(v) => setFilter("licenseType", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-md bg-paper"><SelectValue placeholder="License Type" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All Types</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="exclusive">Exclusive</SelectItem>
                </SelectContent>
            </Select>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Buyer ID"
                    value={(get("buyerId") as string) ?? ""}
                    onChange={(e) => setFilter("buyerId", e.target.value)}
                    uiSize="sm"
                    className="pl-9 bg-paper"
                    rounded="md"
                />
            </div>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Artist ID"
                    value={(get("artistId") as string) ?? ""}
                    onChange={(e) => setFilter("artistId", e.target.value)}
                    uiSize="sm"
                    className="pl-9 bg-paper"
                    rounded="md"
                />
            </div>
        </div>
    );
}
