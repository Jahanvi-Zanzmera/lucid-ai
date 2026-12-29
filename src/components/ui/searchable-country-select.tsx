/* eslint-disable react/no-unescaped-entities */
"use client";

import * as React from "react";
import { useState, useMemo, useRef, useEffect } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    TangerinePlaceholderSelectTrigger,
    TangerinePlaceholderSelectValue,
} from "@/components/ui/select";
import countriesData from "@/constants/countries.json";
import Image from "next/image";

type Country = {
    name: string;
    code: string;
    flag: string;
};

interface SearchableCountrySelectProps {
    value: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export default function SearchableCountrySelect({
    value,
    onValueChange,
    placeholder = "LOCATION",
    className,
}: SearchableCountrySelectProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const countries = countriesData as Country[];

    // Filter countries based on search query
    const filteredCountries = useMemo(() => {
        if (!searchQuery.trim()) {
            return countries;
        }
        const query = searchQuery.toLowerCase();
        return countries.filter(
            (country) =>
                country.name.toLowerCase().includes(query) ||
                country.code.toLowerCase().includes(query)
        );
    }, [searchQuery, countries]);

    // Get selected country display
    const selectedCountry = countries.find((c) => c.name === value);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            setTimeout(() => {
                searchInputRef.current?.focus();
            }, 100);
        } else {
            setSearchQuery(""); // Clear search when closed
        }
    }, [isOpen]);

    return (
        <Select
            value={value}
            onValueChange={(val) => {
                onValueChange(val);
                setIsOpen(false);
            }}
            open={isOpen}
            onOpenChange={setIsOpen}
        >
            <TangerinePlaceholderSelectTrigger
                className={`w-full sm:w-[240px] md:w-[260px] lg:w-[280px] bg-paper border-[1px] border-tangerine hover:border-tangerine text-tangerine uppercase tracking-wide text-sm font-medium rounded-md ${className}`}
            >
                <TangerinePlaceholderSelectValue
                    placeholder={placeholder}
                >
                    {selectedCountry ? (
                        <span className="flex items-center gap-2 normal-case">
                            <span className="text-lg">{selectedCountry.flag}</span>
                            <span>{selectedCountry.name}</span>
                        </span>
                    ) : value ? (
                        <span className="normal-case">{value}</span>
                    ) : (
                        placeholder
                    )}
                </TangerinePlaceholderSelectValue>
            </TangerinePlaceholderSelectTrigger>
            <SelectContent className="max-h-[400px] w-[var(--radix-select-trigger-width)]">
                {/* Search Input */}
                <div className="p-2 border-b sticky top-0 bg-paper z-10">
                    <div className="relative">
                        <Image
                            src="/icon/search_icon.svg"
                            alt="search"
                            width={16}
                            height={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2"
                            style={{ width: "auto", height: "auto" }}
                        />
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search or enter location..."
                            value={searchQuery}
                            onChange={(e) => {
                                e.stopPropagation();
                                setSearchQuery(e.target.value);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === "Escape") {
                                    setIsOpen(false);
                                }
                            }}
                            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-tangerine focus:border-transparent text-sm"
                        />
                    </div>
                </div>

                {/* Country List */}
                {/* Country List */}
                <div className="max-h-[300px] overflow-y-auto">
                    {searchQuery.trim() && !filteredCountries.some(c => c.name.toLowerCase() === searchQuery.trim().toLowerCase()) && (
                        <SelectItem
                            value={searchQuery.trim()}
                            className="cursor-pointer rounded-md"
                        >
                            <span className="flex items-center gap-2">
                                <span className="text-lg">📍</span>
                                <span>Use "{searchQuery}"</span>
                            </span>
                        </SelectItem>
                    )}
                    {filteredCountries.length === 0 && !searchQuery.trim() ? (
                        <div className="px-2 py-4 text-sm text-gray-500 text-center">
                            No locations found
                        </div>
                    ) : (
                        filteredCountries.map((country) => (
                            <SelectItem
                                key={country.code}
                                value={country.name}
                                className="cursor-pointer rounded-md"
                            >
                                <span className="flex items-center gap-2">
                                    <span className="text-lg">{country.flag}</span>
                                    <span>{country.name}</span>
                                </span>
                            </SelectItem>
                        ))
                    )}
                </div>
            </SelectContent>
        </Select>
    );
}

