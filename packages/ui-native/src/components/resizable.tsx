import { GripVerticalIcon } from "lucide-react-native";
import * as React from "react";
import { type LayoutChangeEvent, PanResponder, View } from "react-native";
import { cn } from "../lib/utils";
import { Icon } from "./icon";

interface PanelMeta {
  defaultSize?: number;
  minSize: number;
  maxSize: number;
}

interface GroupContextValue {
  orientation: "horizontal" | "vertical";
  sizes: number[];
  panelIndex: (el: React.ReactElement) => number;
  begin: () => void;
  drag: (handle: number, deltaPx: number) => void;
}

const GroupContext = React.createContext<GroupContextValue | null>(null);
const HandleIndexContext = React.createContext(0);
const PanelIndexContext = React.createContext(0);

const isPanel = (c: React.ReactNode): c is React.ReactElement<ResizablePanelProps> => React.isValidElement(c) && c.type === ResizablePanel;

export interface ResizablePanelGroupProps extends React.ComponentProps<typeof View> {
  orientation?: "horizontal" | "vertical";
}

/** Panels split by a handle you drag. Sizes are percentages: defaultSize={30}. */
export function ResizablePanelGroup({ orientation = "horizontal", className, children, onLayout, ...props }: ResizablePanelGroupProps) {
  const items = React.Children.toArray(children);
  const panels = items.filter(isPanel);
  const metas: PanelMeta[] = panels.map((p) => ({ defaultSize: p.props.defaultSize, minSize: p.props.minSize ?? 0, maxSize: p.props.maxSize ?? 100 }));
  const initial = React.useMemo(() => {
    const given = metas.reduce((sum, m) => sum + (m.defaultSize ?? 0), 0);
    const open = metas.filter((m) => m.defaultSize === undefined).length;
    return metas.map((m) => m.defaultSize ?? (open ? Math.max(0, 100 - given) / open : 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panels.length]);
  const [sizes, setSizes] = React.useState(initial);
  const [px, setPx] = React.useState(0);
  const start = React.useRef(sizes);

  const ctx = React.useMemo<GroupContextValue>(
    () => ({
      orientation,
      sizes,
      panelIndex: (el) => panels.indexOf(el as React.ReactElement<ResizablePanelProps>),
      begin: () => {
        start.current = sizes;
      },
      drag: (handle, deltaPx) => {
        if (px <= 0) return;
        const base = start.current;
        const a = metas[handle];
        const b = metas[handle + 1];
        if (!a || !b) return;
        const pair = base[handle] + base[handle + 1];
        let next = base[handle] + (deltaPx / px) * 100;
        next = Math.max(a.minSize, Math.min(a.maxSize, next));
        next = Math.max(pair - b.maxSize, Math.min(pair - b.minSize, next));
        setSizes(base.map((s, i) => (i === handle ? next : i === handle + 1 ? pair - next : s)));
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orientation, sizes, px, panels.length],
  );

  let panelAt = -1;
  let handleAt = -1;
  return (
    <GroupContext.Provider value={ctx}>
      <View
        className={cn("h-full w-full", orientation === "horizontal" ? "flex-row" : "flex-col", className)}
        onLayout={(e: LayoutChangeEvent) => {
          setPx(orientation === "horizontal" ? e.nativeEvent.layout.width : e.nativeEvent.layout.height);
          onLayout?.(e);
        }}
        {...props}
      >
        {items.map((child, i) => {
          if (isPanel(child)) {
            panelAt += 1;
            return (
              <PanelIndexContext.Provider key={child.key ?? i} value={panelAt}>
                {child}
              </PanelIndexContext.Provider>
            );
          }
          handleAt += 1;
          // A handle sits between panel `handleAt` and `handleAt + 1`.
          return (
            <HandleIndexContext.Provider key={(React.isValidElement(child) && child.key) || i} value={handleAt}>
              {child}
            </HandleIndexContext.Provider>
          );
        })}
      </View>
    </GroupContext.Provider>
  );
}

export interface ResizablePanelProps extends React.ComponentProps<typeof View> {
  /** Percent of the group. Panels without one share what is left. */
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
}

export function ResizablePanel({ defaultSize: _d, minSize: _min, maxSize: _max, className, style, ...props }: ResizablePanelProps) {
  const ctx = React.useContext(GroupContext);
  const index = React.useContext(PanelIndexContext);
  const size = ctx?.sizes[index] ?? 0;
  return <View className={cn("overflow-hidden", className)} style={[{ flexGrow: size, flexShrink: 1, flexBasis: 0 }, style]} {...props} />;
}

export function ResizableHandle({ withHandle, className, ...props }: React.ComponentProps<typeof View> & { withHandle?: boolean }) {
  const ctx = React.useContext(GroupContext);
  const index = React.useContext(HandleIndexContext);
  const horizontal = ctx?.orientation !== "vertical";
  // One responder for the whole gesture: rebuilding it on every size change resets the drag.
  const live = React.useRef({ ctx, index, horizontal });
  live.current = { ctx, index, horizontal };
  const responder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        // Keep the drag when a parent ScrollView asks for the touch.
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderGrant: () => live.current.ctx?.begin(),
        onPanResponderMove: (_, g) => live.current.ctx?.drag(live.current.index, live.current.horizontal ? g.dx : g.dy),
      }),
    [],
  );
  return (
    <View
      role="separator"
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      // 24px touch target around the 1px line.
      className={cn("items-center justify-center bg-transparent", horizontal ? "w-6 -mx-2.5 cursor-col-resize" : "h-6 -my-2.5 cursor-row-resize", className)}
      {...responder.panHandlers}
      {...props}
    >
      <View className={cn("border-line", horizontal ? "h-full w-0 border-l" : "h-0 w-full border-t")} />
      {withHandle ? (
        <View className="absolute h-5 w-3 items-center justify-center rounded-sm border border-line bg-surface-1">
          <Icon as={GripVerticalIcon} className="size-icon-sm text-on-surface-subtle" />
        </View>
      ) : null}
    </View>
  );
}
