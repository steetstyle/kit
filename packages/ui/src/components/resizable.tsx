"use client";

import { GripVerticalIcon } from "lucide-react";
import type * as React from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { cn } from "../lib/utils";

/** Panels split by a handle you drag (or move with the arrow keys). Sizes are percentages: defaultSize={30}. */
export function ResizablePanelGroup({ className, ...props }: React.ComponentProps<typeof Group>) {
  return <Group data-slot="resizable-panel-group" className={cn("flex h-full w-full aria-[orientation=vertical]:flex-col", className)} {...props} />;
}

const pct = (n: number | string | undefined) => (typeof n === "number" ? `${n}%` : n);

/** `defaultSize`, `minSize`, `maxSize` and `collapsedSize` are percentages when numbers (the library reads them as pixels). */
export function ResizablePanel({ defaultSize, minSize, maxSize, collapsedSize, ...props }: React.ComponentProps<typeof Panel>) {
  return (
    <Panel
      data-slot="resizable-panel"
      defaultSize={pct(defaultSize)}
      minSize={pct(minSize)}
      maxSize={pct(maxSize)}
      collapsedSize={pct(collapsedSize)}
      {...props}
    />
  );
}

export function ResizableHandle({ withHandle, className, ...props }: React.ComponentProps<typeof Separator> & { withHandle?: boolean }) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        "relative flex w-0 items-center justify-center border-l border-line outline-none after:absolute after:inset-y-0 after:left-1/2 after:w-3 after:-translate-x-1/2",
        "focus-visible:outline-2 focus-visible:outline-line-focus",
        "aria-[orientation=horizontal]:h-0 aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:border-t aria-[orientation=horizontal]:border-l-0 aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:inset-y-auto aria-[orientation=horizontal]:after:top-1/2 aria-[orientation=horizontal]:after:h-3 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-5 w-3 items-center justify-center rounded-sm border border-line bg-surface-1">
          <GripVerticalIcon className="size-icon-sm text-on-surface-subtle" />
        </div>
      )}
    </Separator>
  );
}
