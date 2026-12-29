"use client";

import { Input } from "@/components/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";
import type { ColumnFiltersState, OnChangeFn } from "@tanstack/react-table";
import { Search } from "lucide-react";

interface Props {
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
    hideRoleFilter?: boolean;
}

export default function UserFilters({ columnFilters, onColumnFiltersChange, hideRoleFilter = false }: Props) {
    const get = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;

    const setFilter = (id: string, value: unknown) => {
        onColumnFiltersChange((prev: ColumnFiltersState) => {
            const next = [...prev.filter((f) => f.id !== id), { id, value }];
            return next;
        });
    };

    return (
        <div className={`w-full mb-4 grid grid-cols-1 gap-3 ${hideRoleFilter ? 'md:grid-cols-3' : 'md:grid-cols-4'}`}>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Search by name/email"
                    value={(get("q") as string) ?? ""}
                    onChange={(e) => setFilter("q", e.target.value)}
                    uiSize="sm"
                    className="pl-9 rounded-full bg-paper"
                    rounded="md"
                />
            </div>
            {!hideRoleFilter && (
                <Select value={(get("role") as string) ?? undefined} onValueChange={(v) => setFilter("role", v === "ALL" ? undefined : v)}>
                    <SelectTrigger className="rounded-md bg-paper px-5 py-5 "><SelectValue placeholder="Role" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">All Roles</SelectItem>
                        <SelectItem value="buyer">Buyer</SelectItem>
                        <SelectItem value="artist">Artist</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                </Select>
            )}
            <Select value={(get("status") as string) ?? undefined} onValueChange={(v) => setFilter("status", v === "ALL" ? undefined : v)}>
                <SelectTrigger className="rounded-md bg-paper  px-5 py-5 "><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}


