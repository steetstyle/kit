"use client";

import { PanelLeftIcon } from "lucide-react";
import { Slot } from "radix-ui";
import * as React from "react";
import { cn, focusRing } from "../lib/utils";
import { Button } from "./button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./sheet";

const SHORTCUT_KEY = "b";

interface SidebarContextValue {
  state: "expanded" | "collapsed";
  /** Width in px after the user resized the sidebar; undefined keeps the `sidebar` size token. */
  width: number | undefined;
  setWidth: (width: number | undefined) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  isMobile: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  toggleSidebar: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

/** Throws outside the provider; with { optional: true } it returns null there instead (for code that works with or without it). */
export function useSidebar(): SidebarContextValue;
export function useSidebar(options: { optional: true }): SidebarContextValue | null;
export function useSidebar(options?: { optional?: boolean }): SidebarContextValue | null {
  const ctx = React.useContext(SidebarContext);
  if (!ctx && !options?.optional) throw new Error("useSidebar must be used inside <SidebarProvider>.");
  return ctx;
}

function useIsMobile() {
  const [mobile, setMobile] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Starting width in px; without it the `sidebar` size token applies. SidebarRail changes it. */
  defaultWidth?: number;
  onWidthChange?: (width: number) => void;
}

/** Holds the open / closed state. Ctrl or ⌘ + B toggles it. Put Sidebar and SidebarInset inside. */
export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  defaultWidth,
  onWidthChange,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile();
  const [width, setInnerWidth] = React.useState(defaultWidth);
  const setWidth = React.useCallback(
    (next: number | undefined) => {
      setInnerWidth(next);
      if (next !== undefined) onWidthChange?.(next);
    },
    [onWidthChange],
  );
  const [openMobile, setOpenMobile] = React.useState(false);
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const toggleSidebar = React.useCallback(() => (isMobile ? setOpenMobile((o) => !o) : setOpen(!open)), [isMobile, open, setOpen]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === SHORTCUT_KEY && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const value = React.useMemo<SidebarContextValue>(
    () => ({ state: open ? "expanded" : "collapsed", width, setWidth, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [open, width, setWidth, setOpen, isMobile, openMobile, toggleSidebar],
  );
  // The resized width replaces the size token for everything inside (the sidebar and anything aligned to it).
  const widthStyle = width === undefined ? style : ({ ...style, "--kit-sidebar": `${width}px` } as React.CSSProperties);
  return (
    <SidebarContext.Provider value={value}>
      <div data-slot="sidebar-wrapper" data-state={value.state} className={cn("flex min-h-svh w-full", className)} style={widthStyle} {...props}>
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends React.ComponentProps<"aside"> {
  side?: "left" | "right";
  /** offcanvas: hides completely; icon: shrinks to icons; none: always open. */
  collapsible?: "offcanvas" | "icon" | "none";
  /** Accessible name of the navigation landmark and of the mobile sheet. */
  label?: string;
}

export function Sidebar({ side = "left", collapsible = "offcanvas", label = "Sidebar", className, children, ...props }: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (isMobile && collapsible !== "none") {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side={side} className="gap-0 bg-surface-2 p-0" data-slot="sidebar" data-mobile="true">
          <SheetHeader className="sr-only">
            <SheetTitle>{label}</SheetTitle>
            <SheetDescription>Navigation</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  const hidden = collapsible === "offcanvas" && state === "collapsed";
  return (
    <aside
      data-slot="sidebar"
      data-state={state}
      data-side={side}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      aria-label={label}
      hidden={hidden}
      className={cn(
        "sticky top-0 flex h-svh shrink-0 flex-col bg-surface-2 text-on-surface",
        side === "left" ? "border-r border-line" : "order-last border-l border-line",
        collapsible === "icon" && state === "collapsed" ? "w-14" : "w-sidebar",
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

export function SidebarTrigger({ className, onClick, ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, isMobile, open, openMobile } = useSidebar();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className={cn("[&_svg:not([class*='size-'])]:size-icon-lg", className)}
      onClick={(e) => {
        onClick?.(e);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon />
    </Button>
  );
}

/**
 * The drag handle on the sidebar's edge: drag or use ← → (Shift for bigger steps) to resize between the
 * `sidebar-min` and `sidebar-max` size tokens, Home / End for the limits, Enter to reset, click to collapse.
 * Put it last inside Sidebar.
 */
export function SidebarRail({ className, label = "Resize sidebar", ...props }: React.ComponentProps<"div"> & { label?: string }) {
  const { width, setWidth, toggleSidebar, isMobile } = useSidebar();
  const ref = React.useRef<HTMLDivElement>(null);
  const limits = () => {
    const cs = getComputedStyle(ref.current!);
    const n = (name: string) => Number.parseFloat(cs.getPropertyValue(name)) || 0;
    return { min: n("--kit-sidebar-min"), max: n("--kit-sidebar-max"), base: n("--kit-sidebar") };
  };
  const [aria, setAria] = React.useState<{ min: number; max: number; now: number }>();
  React.useEffect(() => {
    if (!ref.current) return;
    const l = limits();
    setAria({ min: l.min, max: l.max, now: width ?? l.base });
  }, [width]);
  if (isMobile) return null;
  const clamp = (w: number) => {
    const { min, max } = limits();
    return Math.round(Math.min(max, Math.max(min, w)));
  };
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // kit-allow: DOM query selector, not a class
    const aside = ref.current!.closest("[data-slot=sidebar]") as HTMLElement | null;
    const left = aside?.dataset.side !== "right";
    const startX = e.clientX;
    const startW = aside?.getBoundingClientRect().width ?? limits().base;
    let moved = false;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 2) moved = true;
      if (moved) setWidth(clamp(startW + (left ? dx : -dx)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.removeProperty("cursor");
      if (!moved) toggleSidebar();
    };
    document.body.style.cursor = "col-resize";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const { min, max, base } = limits();
    const now = width ?? base;
    const step = e.shiftKey ? 48 : 16;
    const next =
      e.key === "ArrowRight" ? now + step : e.key === "ArrowLeft" ? now - step : e.key === "Home" ? min : e.key === "End" ? max : undefined;
    if (e.key === "Enter") {
      e.preventDefault();
      setWidth(undefined);
    } else if (next !== undefined) {
      e.preventDefault();
      setWidth(clamp(next));
    }
  };
  return (
    <div
      ref={ref}
      data-slot="sidebar-rail"
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={aria?.min}
      aria-valuemax={aria?.max}
      aria-valuenow={aria?.now}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute inset-y-0 -right-1.5 z-10 w-3 cursor-col-resize touch-none outline-none",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-0 after:-translate-x-1/2 after:border-l-2 after:border-transparent hover:after:border-line focus-visible:after:border-line-focus",
        className,
      )}
      {...props}
    />
  );
}

export function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return <main data-slot="sidebar-inset" className={cn("relative flex min-w-0 flex-1 flex-col bg-surface-1", className)} {...props} />;
}

export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-2 p-2", className)} {...props} />;
}

export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("flex flex-col gap-2 p-2", className)} {...props} />;
}

export function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-content" className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-auto", className)} {...props} />;
}

export function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-separator" role="separator" className={cn("mx-2 h-0 border-t border-line", className)} {...props} />;
}

export function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" className={cn("relative flex w-full min-w-0 flex-col p-2", className)} {...props} />;
}

export function SidebarGroupLabel({ className, asChild = false, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const { state } = useSidebar();
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="sidebar-group-label"
      className={cn(
        "flex h-control-sm items-center px-2 text-caption text-on-surface-subtlest",
        // As a button (e.g. a CollapsibleTrigger that folds the group) it needs the focus ring and a hover state.
        asChild && ["rounded-sm hover:text-on-surface", focusRing],
        state === "collapsed" && "sr-only",
        className,
      )}
      {...props}
    />
  );
}

export function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group-content" className={cn("w-full text-body-md", className)} {...props} />;
}

export function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-1", className)} {...props} />;
}

export function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("relative", className)} {...props} />;
}

export function SidebarMenuButton({
  asChild = false,
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; isActive?: boolean }) {
  const { state } = useSidebar();
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="sidebar-menu-button"
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-control-md w-full items-center gap-2 overflow-hidden rounded-md px-2 text-left text-body-md text-on-surface transition-colors",
        focusRing,
        "hover:bg-overlay-hover active:bg-overlay-pressed disabled:pointer-events-none disabled:text-on-disabled",
        "data-[active=true]:bg-selected [&>svg]:size-icon-lg [&>svg]:shrink-0 [&>span:last-child]:truncate",
        state === "collapsed" && "[&>span:last-child]:sr-only",
        className,
      )}
      {...props}
    />
  );
}

/** A small pill after the label: "Beta", a count. */
export function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"span">) {
  const { state } = useSidebar();
  return (
    <span
      data-slot="sidebar-menu-badge"
      className={cn("shrink-0 rounded-full bg-surface-3 px-1.5 text-caption text-on-surface-subtle", state === "collapsed" && "sr-only", className)}
      {...props}
    />
  );
}

/** The keyboard shortcut at the end of a row ("⌘K"). Pushes itself to the right edge. */
export function SidebarMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  const { state } = useSidebar();
  return (
    <span
      data-slot="sidebar-menu-shortcut"
      className={cn("ml-auto shrink-0 px-1 text-caption text-on-surface-subtle", state === "collapsed" && "sr-only", className)}
      {...props}
    />
  );
}
