/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
    ColumnDef,
    TableOptions,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

import { DateRangeFilter } from "./filter/DateRangeFilter";
import { TextFilter } from "./filter/TextFilter";
import { DataTable } from "./table";
import { Button } from "@/components/ui/";
import { useState, useRef, useEffect } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/ui/use-toast";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Settings2, Filter, Rocket, Upload, CheckCircle2, Loader2 } from "lucide-react";

interface OrderTableProps<TData, TValue> extends Partial<TableOptions<TData>> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    isLoading?: boolean;
    filters?: {
        id: boolean;
    };
    showColumnFilters?: boolean;
    dateFilterColumn?: string,
    idFilterColumn?: string,
    selectedIds?: any[],
    children?: any,
    setSelectedIds?: React.Dispatch<React.SetStateAction<any[]>>;
    refetch?: () => void;
}