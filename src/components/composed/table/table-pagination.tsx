import { Table } from "@tanstack/react-table";
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    DoubleArrowLeftIcon,
    DoubleArrowRightIcon,
} from "@radix-ui/react-icons";

import { Button } from "@/components/ui/";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";



interface DataTablePaginationProps<TData> {
    table: Table<TData>;
}


export function DataTablePagination<TData>({ table }: DataTablePaginationProps<TData>) {
    const pageIndex = table.getState().pagination.pageIndex + 1;
    const pageCount = table.getPageCount();

    return (
        <div className="flex items-center justify-between gap-3 px-3 py-2 border rounded-md">
            <div className="flex items-center gap-2">
                <p className="text-base text-night-sky">Rows per page</p>
                <Select
                    value={`${table.getState().pagination.pageSize}`}
                    onValueChange={(value) => table.setPageSize(Number(value))}
                >
                    <SelectTrigger className="h-8 w-[90px]">
                        <SelectValue placeholder={table.getState().pagination.pageSize} />
                    </SelectTrigger>
                    <SelectContent side="top" align="start">
                        {[10, 25, 50, 100].map((pageSize) => (
                            <SelectItem key={pageSize} value={`${pageSize}`}>
                                {pageSize}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="primary" size="sm" className="h-8 px-2"
                    onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                    <DoubleArrowLeftIcon className="h-4 w-4" />
                </Button>
                <Button variant="primary" size="sm" className="h-8 px-2"
                    onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                    <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <div className="mx-1 min-w-[110px] text-center text-sm">
                    Page {pageIndex} of {pageCount}
                </div>
                <Button variant="primary" size="sm" className="h-8 px-2"
                    onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                    <ChevronRightIcon className="h-4 w-4" />
                </Button>
                <Button variant="primary" size="sm" className="h-8 px-2"
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                    <DoubleArrowRightIcon className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}


