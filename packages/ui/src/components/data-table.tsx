"use client";

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowData,
  type SortingFn,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type { ColumnDef };

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** "end" right-aligns the header and the cells (numbers, amounts). */
    align?: "start" | "end";
  }
}

/** Sort strings by the language's alphabet (so "Çağla" sits with C, not after Z) and numbers by value. */
function sortingFnFor(locale?: string): SortingFn<any> {
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  return (a, b, columnId) => {
    const x = a.getValue(columnId);
    const y = b.getValue(columnId);
    if (typeof x === "number" && typeof y === "number") return x - y;
    return collator.compare(String(x ?? ""), String(y ?? ""));
  };
}

export interface DataTableProps<TData> {
  /** BCP 47 tag that decides how text sorts, e.g. "tr-TR". */
  locale?: string;
  columns: ColumnDef<TData, any>[];
  data: TData[];
  /** Text when there are no rows. */
  emptyText?: string;
  /** Rows per page; leave out to show every row. */
  pageSize?: number;
  getRowId?: (row: TData, index: number) => string;
  onRowClick?: (row: TData) => void;
  className?: string;
  "aria-label"?: string;
}

/**
 * Table with sortable columns and optional paging (TanStack Table). Columns are `{ accessorKey, header, cell? }`;
 * click a header to sort, set `enableSorting: false` on a column to turn it off.
 */
export function DataTable<TData>({ columns, data, emptyText = "No results.", locale, pageSize, getRowId, onRowClick, className, ...props }: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const table = useReactTable({
    columns,
    data,
    getRowId,
    defaultColumn: { sortingFn: sortingFnFor(locale) },
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(pageSize ? { getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageSize, pageIndex: 0 } } } : {}),
  });

  return (
    <div data-slot="data-table" className={cn("flex w-full flex-col gap-3", className)}>
      <div className="rounded-md border border-line">
        <Table aria-label={props["aria-label"]}>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const end = header.column.columnDef.meta?.align === "end";
                  return (
                    <TableHead key={header.id} className={cn(end && "text-right")} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <Button variant="ghost" size="sm" className={end ? "-mr-3" : "-ml-3"} onClick={header.column.getToggleSortingHandler()}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? <ArrowUpIcon /> : sorted === "desc" ? <ArrowDownIcon /> : <ArrowUpDownIcon className="text-on-surface-subtlest" />}
                        </Button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className={cn(onRowClick && "cursor-pointer")} onClick={onRowClick ? () => onRowClick(row.original) : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cn(cell.column.columnDef.meta?.align === "end" && "text-right tabular-nums")}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center text-on-surface-subtle">
                  {emptyText}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {pageSize ? (
        <div className="flex items-center justify-end gap-2">
          <span className="mr-auto text-caption text-on-surface-subtle" aria-live="polite">
            {table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </span>
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
