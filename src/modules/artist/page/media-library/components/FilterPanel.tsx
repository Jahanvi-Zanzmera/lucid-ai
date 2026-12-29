import { Button } from "@/components/ui";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { StatusFilter, DateRangeFilter, SizeFilter, DimensionFilter, SortOption } from "../types";

interface FilterPanelProps {
    showFilters: boolean;
    statusFilter: StatusFilter;
    dateRangeFilter: DateRangeFilter;
    sizeFilter: SizeFilter;
    dimensionFilter: DimensionFilter;
    sortOption: SortOption;
    onStatusFilterChange: (value: StatusFilter) => void;
    onDateRangeFilterChange: (value: DateRangeFilter) => void;
    onSizeFilterChange: (value: SizeFilter) => void;
    onDimensionFilterChange: (value: DimensionFilter) => void;
    onSortOptionChange: (value: SortOption) => void;
    onClearFilters: () => void;
}

export default function FilterPanel({
    showFilters,
    statusFilter,
    // dateRangeFilter,
    // sizeFilter,
    // dimensionFilter,
    sortOption,
    onStatusFilterChange,
    // onDateRangeFilterChange,
    // onSizeFilterChange,
    // onDimensionFilterChange,
    onSortOptionChange,
    onClearFilters
}: FilterPanelProps) {
    if (!showFilters) return null;

    return (
        <div className="mb-6 bg-paper border border-night-sky/10 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Status Filter */}
                <div>
                    <label className="block text-sm font-medium text-night-sky mb-2">
                        Status
                    </label>
                    <Select
                        value={statusFilter}
                        onValueChange={(value) => onStatusFilterChange(value as StatusFilter)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Date Range Filter */}
                {/* <div>
                    <label className="block text-sm font-medium text-night-sky mb-2">
                        Date Range
                    </label>
                    <Select
                        value={dateRangeFilter}
                        onValueChange={(value) => onDateRangeFilterChange(value as DateRangeFilter)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Time" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Time</SelectItem>
                            <SelectItem value="today">Today</SelectItem>
                            <SelectItem value="week">This Week</SelectItem>
                            <SelectItem value="month">This Month</SelectItem>
                            <SelectItem value="year">This Year</SelectItem>
                        </SelectContent>
                    </Select>
                </div> */}

                {/* File Size Filter */}
                {/* <div>
                    <label className="block text-sm font-medium text-night-sky mb-2">
                        File Size
                    </label>
                    <Select
                        value={sizeFilter}
                        onValueChange={(value) => onSizeFilterChange(value as SizeFilter)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Sizes" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Sizes</SelectItem>
                            <SelectItem value="small">Small (&lt; 1 MB)</SelectItem>
                            <SelectItem value="medium">Medium (1-10 MB)</SelectItem>
                            <SelectItem value="large">Large (&gt; 10 MB)</SelectItem>
                        </SelectContent>
                    </Select>
                </div> */}

                {/* Dimension Filter */}
                {/* <div>
                    <label className="block text-sm font-medium text-night-sky mb-2">
                        Dimensions
                    </label>
                    <Select
                        value={dimensionFilter}
                        onValueChange={(value) => onDimensionFilterChange(value as DimensionFilter)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="All Dimensions" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Dimensions</SelectItem>
                            <SelectItem value="small">Small (&lt; 1000px)</SelectItem>
                            <SelectItem value="medium">Medium (1000-2000px)</SelectItem>
                            <SelectItem value="large">Large (&gt; 2000px)</SelectItem>
                        </SelectContent>
                    </Select>
                </div> */}

                {/* Sort Option */}
                <div>
                    <label className="block text-sm font-medium text-night-sky mb-2">
                        Sort By
                    </label>
                    <Select
                        value={sortOption}
                        onValueChange={(value) => onSortOptionChange(value as SortOption)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Newest First" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Newest First</SelectItem>
                            <SelectItem value="oldest">Oldest First</SelectItem>
                            <SelectItem value="largest">Largest File</SelectItem>
                            <SelectItem value="smallest">Smallest File</SelectItem>
                            <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                            <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Clear Filters */}
                <div className="flex items-end justify-end">
                    <Button
                        variant="outline"
                        size="md"
                        onClick={onClearFilters}
                        className="px-12"
                    >

                        {/* <X className="w-4 h-4 mr-2" /> */}
                        Clear Filters
                    </Button>
                </div>
            </div>
        </div>
    );
}

