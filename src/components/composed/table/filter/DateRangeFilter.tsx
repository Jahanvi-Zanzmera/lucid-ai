import { Column } from "@tanstack/react-table";
import { format } from "date-fns";

import * as React from "react";
import { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import { Separator } from "@/components/ui/separator";

import { DatePickerWithRange } from "@/components/composed/table/date-picker-with-range";


import {
    DATE_RANGE_PRESETS,
    getDateFromPreset,
} from "@/constants/date-range-preset";
import { Calendar } from "lucide-react";

interface DateRangeFilterProps<TData, TValue> {
    column?: Column<TData, TValue>;
    title?: string;
}

export function DateRangeFilter<TData, TValue>({
    column,
    title,
}: DateRangeFilterProps<TData, TValue>) {
    const [selectedPreset, setSelectedPreset] = React.useState<number | null>(
        null
    );
    const [date, setDate] = React.useState<DateRange | undefined>();
    const handlePresetSelect = (preset: number) => {
        setSelectedPreset(preset);
        const range = getDateFromPreset(preset);
        setDate(range);
        column?.setFilterValue(range);
    };

    const handleCustomRangeSelect = (range: DateRange | undefined) => {
        setSelectedPreset(null);
        setDate(range);
        column?.setFilterValue(range);
    };

    const clearFilter = () => {
        setSelectedPreset(null);
        setDate(undefined);
        column?.setFilterValue(undefined);
    };

    const formatSelectedRange = () => {
        if (selectedPreset !== null) {
            return DATE_RANGE_PRESETS.find(
                (preset) => preset.value === selectedPreset
            )?.label;
        }
        if (date?.from) {
            return date.to
                ? `${format(date.from, "PP")} - ${format(date.to, "PP")}`
                : format(date.from, "PP");
        }
        return null;
    };

    return (
        <Popover>
            <PopoverTrigger asChild className="w-full">
                <Button variant="outline" size="sm" className="h-8 border-dashed">
                    <Calendar className="mr-2 h-4 w-4" />
                    {title}
                    {date && (
                        <>
                            <Separator orientation="vertical" className="mx-2 h-4" />
                            <span className="hidden space-x-1 lg:flex">
                                {formatSelectedRange()}
                            </span>
                        </>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <div className="flex flex-col space-y-2 p-2">
                    {DATE_RANGE_PRESETS.map((preset) => (
                        <Button
                            key={preset.value}
                            onClick={() => handlePresetSelect(preset.value)}
                            variant={selectedPreset === preset.value ? "secondary" : "ghost"}
                            className="justify-start text-left font-normal"
                        >
                            <span>{preset.label}</span>
                        </Button>
                    ))}
                </div>
                <Separator />
                <div className="p-2">
                    <DatePickerWithRange date={date} setDate={handleCustomRangeSelect} />
                </div>
                {date && (
                    <>
                        <Separator />
                        <div className="p-2">
                            <Button
                                variant="ghost"
                                onClick={clearFilter}
                                className="w-full justify-center"
                            >
                                Clear filter
                            </Button>
                        </div>
                    </>
                )}
            </PopoverContent>
        </Popover>
    );
}