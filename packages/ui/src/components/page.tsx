import type * as React from "react";
import { cn } from "../lib/utils";

/**
 * The frame of a list or settings page inside an app shell: a 960px column with the title row, an optional
 * toolbar (tabs, search, filters) and sections.
 *
 * <Page>
 *   <PageHeader><PageTitle>Projeler</PageTitle><PageActions>…</PageActions></PageHeader>
 *   <PageToolbar>…</PageToolbar>
 *   <PageSection><PageSectionHeader><PageSectionTitle>Son</PageSectionTitle></PageSectionHeader>…</PageSection>
 * </Page>
 */
export function Page({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="page" className={cn("mx-auto flex w-full max-w-252 flex-col px-6 pt-8 pb-16", className)} {...props} />;
}

export function PageHeader({ className, ...props }: React.ComponentProps<"header">) {
  return <header data-slot="page-header" className={cn("flex min-h-8 items-center gap-2", className)} {...props} />;
}

export function PageTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return <h1 data-slot="page-title" className={cn("font-heading text-heading-lg text-on-surface", className)} {...props} />;
}

/** Buttons at the end of the header or toolbar row (search, sort, "Yeni proje"). */
export function PageActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="page-actions" className={cn("ml-auto flex shrink-0 items-center gap-1", className)} {...props} />;
}

/** The row under the title: line tabs on the left, PageActions on the right. */
export function PageToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="page-toolbar" className={cn("mt-3 flex min-h-control-sm items-center gap-2", className)} {...props} />;
}

export function PageSection({ className, ...props }: React.ComponentProps<"section">) {
  return <section data-slot="page-section" className={cn("mt-7 flex flex-col gap-3", className)} {...props} />;
}

export function PageSectionHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="page-section-header" className={cn("flex min-h-control-sm items-center gap-2", className)} {...props} />;
}

/** `variant="label"`: the small grey label used above tiles ("Yeni oluştur"). */
export function PageSectionTitle({ className, variant = "title", ...props }: React.ComponentProps<"h2"> & { variant?: "title" | "label" }) {
  return (
    <h2
      data-slot="page-section-title"
      className={cn(variant === "title" ? "text-message font-medium text-on-surface" : "text-caption text-on-surface-subtle", className)}
      {...props}
    />
  );
}
