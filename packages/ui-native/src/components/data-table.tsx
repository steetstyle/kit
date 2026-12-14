import {
  type ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowData,
  type SortingFn,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Button } from "./button";
import { Icon } from "./icon";
import { Text } from "./text";

export type { ColumnDef };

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

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** "end" right-aligns the header and the cells (numbers, amounts). */
    align?: "start" | "end";
  }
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
 * Renders a column's `header` / `cell` as its own component, so they may use hooks (like web `flexRender`).
 * A plain string or number is wrapped in Text, because React Native cannot show bare text.
 */
function Content<C>({ def, ctx, fallback, className }: { def: unknown; ctx: C; fallback: () => React.ReactNode; className?: string }) {
  const node = (typeof def === "function" ? (def as (c: C) => React.ReactNode)(ctx) : (def ?? fallback())) as React.ReactNode;
  return typeof node === "string" || typeof node === "number" ? <Text className={className}>{node}</Text> : <>{node}</>;
}

/**
 * Table with sortable columns and optional paging (TanStack Table). Same columns as the web DataTable:
 * `{ accessorKey, header, cell? }`; press a header to sort. Rows share the width equally.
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
  const rows = table.getRowModel().rows;

  return (
    <View className={cn("w-full gap-3", className)}>
      <View role="table" aria-label={props["aria-label"]} className="overflow-hidden rounded-md border border-line">
        {table.getHeaderGroups().map((group) => (
          <View key={group.id} role="row" className="flex-row border-b border-line">
            {group.headers.map((header) => {
              const sorted = header.column.getIsSorted();
              const end = header.column.columnDef.meta?.align === "end";
              const label = header.isPlaceholder ? null : <Content def={header.column.columnDef.header} ctx={header.getContext()} fallback={() => header.column.id} className="text-label text-on-surface-subtle" />;
              return (
                <View key={header.id} role="columnheader" aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined} className={cn("h-table-row min-w-24 flex-1 justify-center px-3", end && "items-end")}>
                  {header.column.getCanSort() ? (
                    <Pressable
                      role="button"
                      onPress={header.column.getToggleSortingHandler()}
                      className={cn("flex-row items-center gap-1 rounded-sm", end ? "self-end" : "self-start", focusRing)}
                    >
                      {label}
                      <Icon as={sorted === "asc" ? ArrowUpIcon : sorted === "desc" ? ArrowDownIcon : ArrowUpDownIcon} className="size-icon-sm text-on-surface-subtlest" />
                    </Pressable>
                  ) : (
                    label
                  )}
                </View>
              );
            })}
          </View>
        ))}
        {rows.length ? (
          rows.map((row) => (
            <Pressable
              key={row.id}
              role="row"
              disabled={!onRowClick}
              onPress={onRowClick ? () => onRowClick(row.original) : undefined}
              className={cn("flex-row border-b border-line last:border-b-0", onRowClick && "active:bg-overlay-pressed web:hover:bg-overlay-hover")}
            >
              {row.getVisibleCells().map((cell) => (
                <View key={cell.id} role="cell" className={cn("h-table-row min-w-24 flex-1 justify-center px-3", cell.column.columnDef.meta?.align === "end" && "items-end")}>
                  <Content def={cell.column.columnDef.cell} ctx={cell.getContext()} fallback={() => String(cell.getValue() ?? "")} className={cell.column.columnDef.meta?.align === "end" ? "text-right" : undefined} />
                </View>
              ))}
            </Pressable>
          ))
        ) : (
          <View className="h-table-row items-center justify-center">
            <Text className="text-on-surface-subtle">{emptyText}</Text>
          </View>
        )}
      </View>
      {pageSize ? (
        <View className="flex-row items-center justify-end gap-2">
          <Text variant="caption" className="mr-auto" aria-live="polite">
            {table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </Text>
          <Button variant="outline" size="sm" onPress={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            <Text>Previous</Text>
          </Button>
          <Button variant="outline" size="sm" onPress={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            <Text>Next</Text>
          </Button>
        </View>
      ) : null}
    </View>
  );
}
