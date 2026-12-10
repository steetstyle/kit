import { PanelLeftIcon } from "lucide-react-native";
import { Slot } from "@rn-primitives/slot";
import * as React from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Button } from "./button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "./drawer";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

interface SidebarContextValue {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  isMobile: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  toggleSidebar: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used inside <SidebarProvider>.");
  return ctx;
}

export interface SidebarProviderProps extends React.ComponentProps<typeof View> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Holds the open / closed state. Below 768 dp wide the sidebar becomes a drawer. Put Sidebar and SidebarInset inside. */
export function SidebarProvider({ defaultOpen = true, open: openProp, onOpenChange, className, children, ...props }: SidebarProviderProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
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
  const value = React.useMemo<SidebarContextValue>(
    () => ({ state: open ? "expanded" : "collapsed", open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [open, setOpen, isMobile, openMobile, toggleSidebar],
  );
  return (
    <SidebarContext.Provider value={value}>
      <View className={cn("min-h-full w-full flex-1 flex-row", className)} {...props}>
        {children}
      </View>
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends React.ComponentProps<typeof View> {
  side?: "left" | "right";
  /** offcanvas and icon hide the sidebar completely (native has no icon rail); none keeps it always open. */
  collapsible?: "offcanvas" | "icon" | "none";
  /** Accessible name of the navigation landmark and of the mobile drawer. */
  label?: string;
}

export function Sidebar({ side = "left", collapsible = "offcanvas", label = "Sidebar", className, children, ...props }: SidebarProps) {
  const ctx = useSidebar();
  const { isMobile, state, openMobile, setOpenMobile } = ctx;

  if (isMobile && collapsible !== "none") {
    return (
      <Drawer direction={side} open={openMobile} onOpenChange={setOpenMobile}>
        <DrawerContent className="bg-surface-2 p-0">
          {/* The drawer renders in a portal, which does not carry React context from here. */}
          <SidebarContext.Provider value={ctx}>
            <DrawerHeader className="sr-only">
              <DrawerTitle>{label}</DrawerTitle>
              <DrawerDescription>Navigation</DrawerDescription>
            </DrawerHeader>
            <View className="h-full w-full">{children}</View>
          </SidebarContext.Provider>
        </DrawerContent>
      </Drawer>
    );
  }

  if (collapsible !== "none" && state === "collapsed") return null;
  return (
    <View
      role="navigation"
      aria-label={label}
      className={cn("w-64 shrink-0 bg-surface-2", side === "left" ? "border-r border-line" : "order-last border-l border-line", className)}
      {...props}
    >
      <TextClassContext.Provider value="text-on-surface">{children}</TextClassContext.Provider>
    </View>
  );
}

export function SidebarTrigger({ className, onPress, ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      className={className}
      onPress={(e) => {
        onPress?.(e);
        toggleSidebar();
      }}
      {...props}
    >
      <Icon as={PanelLeftIcon} />
    </Button>
  );
}

export function SidebarInset({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="main" className={cn("relative min-w-0 flex-1 bg-surface-1", className)} {...props} />;
}

export function SidebarHeader({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("gap-2 p-2", className)} {...props} />;
}

export function SidebarFooter({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("gap-2 p-2", className)} {...props} />;
}

export function SidebarContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("min-h-0 flex-1 gap-2", className)} {...props} />;
}

export function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="separator" className={cn("mx-2 h-0 border-t border-line", className)} {...props} />;
}

export function SidebarGroup({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("w-full min-w-0 p-2", className)} {...props} />;
}

export function SidebarGroupLabel({ className, asChild = false, ...props }: React.ComponentProps<typeof Text> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : Text;
  return <Comp className={cn("h-control-sm px-2 text-caption text-on-surface-subtlest", className)} {...(props as object)} />;
}

export function SidebarGroupContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("w-full", className)} {...props} />;
}

export function SidebarMenu({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="list" className={cn("w-full min-w-0 gap-1", className)} {...props} />;
}

export function SidebarMenuItem({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="listitem" className={cn("relative", className)} {...props} />;
}

export function SidebarMenuButton({
  asChild = false,
  isActive = false,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Pressable> & { asChild?: boolean; isActive?: boolean }) {
  const Comp = asChild ? Slot : Pressable;
  return (
    <TextClassContext.Provider value={cn("text-body-md text-on-surface", isActive && "font-medium", props.disabled && "text-on-disabled")}>
      <Comp
        role="button"
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "h-control-md w-full flex-row items-center gap-2 overflow-hidden rounded-md px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover",
          focusRing,
          isActive && "bg-selected",
          className,
        )}
        {...(props as object)}
      >
        {children as React.ReactNode}
      </Comp>
    </TextClassContext.Provider>
  );
}
