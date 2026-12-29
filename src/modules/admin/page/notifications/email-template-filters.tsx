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

export default function EmailTemplateFilters({ columnFilters, onColumnFiltersChange }: Props) {
    const get = (id: string) => columnFilters.find((f) => f.id === id)?.value as unknown;

    const setFilter = (id: string, value: unknown) => {
        onColumnFiltersChange((prev: ColumnFiltersState) => {
            const next = [...prev.filter((f) => f.id !== id), { id, value }];
            return next;
        });
    };

    return (
        <div className="w-full mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Search templates"
                    value={(get("q") as string) ?? ""}
                    onChange={(e) => setFilter("q", e.target.value)}
                    uiSize="sm"
                    className="pl-9 rounded-full bg-paper"
                />
            </div>
            <Select
                value={(get("category") as string) ?? "all"}
                onValueChange={(v) => setFilter("category", v === "all" ? undefined : v)}
            >
                <SelectTrigger className="rounded-full bg-paper">
                    <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="transaction">Transaction</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="notification">Notification</SelectItem>
                </SelectContent>
            </Select>
            <Select
                value={(get("isActive") as string) ?? "all"}
                onValueChange={(v) => setFilter("isActive", v === "all" ? undefined : v === "true")}
            >
                <SelectTrigger className="rounded-full bg-paper">
                    <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}

