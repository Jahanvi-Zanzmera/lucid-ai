"use client";

import { ColumnDef, Table, TableOptions, flexRender } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

import {
    TableBody,
    TableCell,
    Table as TableComponent,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";

import { DataTablePagination } from "./table-pagination";

interface DataTableProps<TData, TValue> extends Partial<TableOptions<TData>> {
    table: Table<TData>;
    columns: ColumnDef<TData, TValue>[];
    enablePagination?: boolean;
    className?: string;
}

export function DataTable<TData, TValue>({
    table,
    columns,
    enablePagination = true,
    className,
}: DataTableProps<TData, TValue>) {
    return (
        <div className={cn("space-y-4 w-full", className)}>
            <div className="rounded-md border overflow-x-auto relative max-w-full">
                <TableComponent className="[&_th]:bg-muted/60 [&_th]:font-semibold [&_th]:text-foreground">
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    const isActionColumn = header.column.id === 'action';
                                    return (
                                        <TableHead
                                            key={header.id}
                                            style={{
                                                width: header.getSize(),
                                                ...(isActionColumn && {
                                                    position: 'sticky',
                                                    right: 0,
                                                    backgroundColor: 'white',
                                                    zIndex: 10,
                                                    boxShadow: 'inset 2px 0 0 rgba(0,0,0,0.06)'
                                                })
                                            }}
                                        >
                                            {header.isPlaceholder ? null : (
                                                <div className="relative">
                                                    {flexRender(
                                                        header.column.columnDef
                                                            .header,
                                                        header.getContext()
                                                    )}
                                                    {header.column.getCanResize() && (
                                                        <div
                                                            onMouseDown={header.getResizeHandler()}
                                                            onTouchStart={header.getResizeHandler()}
                                                            className={`absolute right-0 top-0 h-full w-1 cursor-col-resize bg-gray-300 opacity-0 hover:opacity-100 ${header.column.getIsResizing()
                                                                ? "opacity-100"
                                                                : ""
                                                                }`}
                                                            style={{
                                                                height: "100%",
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && "selected"
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => {
                                        const isActionColumn = cell.column.id === 'action';
                                        return (
                                            <TableCell
                                                key={cell.id}
                                                style={{
                                                    width: cell.column.getSize(),
                                                    ...(isActionColumn && {
                                                        position: 'sticky',
                                                        right: 0,
                                                        backgroundColor: 'white',
                                                        zIndex: 10,
                                                        boxShadow: 'inset 2px 0 0 rgba(0,0,0,0.06)'
                                                    })
                                                }}
                                            >
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </TableComponent>
            </div>
            {/* <DataTablePagination table={table} /> */}
            {enablePagination && <DataTablePagination table={table} />}
        </div>
    );
}