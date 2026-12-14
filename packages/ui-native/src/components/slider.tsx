import * as React from "react";
import { type LayoutChangeEvent, PanResponder, View } from "react-native";
import { useControllable } from "../lib/use-controllable";
import { cn, focusRing } from "../lib/utils";

export interface SliderProps extends Omit<React.ComponentProps<typeof View>, "children"> {
  /** Same shape as the web Slider: one value draws one thumb, two values draw a range. */
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  /** Called once when a drag ends, like Radix's onValueCommit. */
  onValueCommit?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Pick a number, or a range with two values, on a track: drag a thumb or tap the track (the
 * nearest thumb moves). Screen readers adjust each thumb by `step` (swipe up / down on iOS,
 * volume keys on Android). Label it with aria-label or Field.
 */
export function Slider({
  className,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...props
}: SliderProps) {
  const [raw, setValues] = useControllable(value, defaultValue ?? [min], onValueChange);
  const values = React.useMemo(() => (raw.length ? raw : [min]).map((v) => clamp(v, min, max)), [raw, min, max]);
  const range = values.length > 1;
  const width = React.useRef(0);
  const latest = React.useRef(values);
  latest.current = values;
  /** The thumb a drag moves, chosen when it starts. */
  const active = React.useRef(0);

  const toValue = React.useCallback(
    (x: number) => {
      const ratio = width.current > 0 ? clamp(x / width.current, 0, 1) : 0;
      return clamp(Math.round((min + ratio * (max - min)) / step) * step, min, max);
    },
    [min, max, step],
  );
  /** Moves one thumb; a thumb cannot pass its neighbours, as in Radix. */
  const move = React.useCallback(
    (index: number, next: number) => {
      const cur = latest.current;
      const lo = index > 0 ? cur[index - 1]! : min;
      const hi = index < cur.length - 1 ? cur[index + 1]! : max;
      const v = clamp(next, lo, hi);
      if (v === cur[index]) return cur;
      const out = cur.map((c, i) => (i === index ? v : c));
      latest.current = out;
      setValues(out);
      return out;
    },
    [min, max, setValues],
  );
  const nearest = (v: number) => {
    const cur = latest.current;
    let best = 0;
    cur.forEach((c, i) => {
      if (Math.abs(c - v) < Math.abs(cur[best]! - v)) best = i;
    });
    return best;
  };
  /** Set while the grabbed thumb sits on another one: the first move's direction picks which. */
  const stacked = React.useRef(false);

  const responder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderGrant: (e) => {
          const v = toValue(e.nativeEvent.locationX);
          active.current = nearest(v);
          const cur = latest.current;
          stacked.current = cur.filter((c) => c === cur[active.current]).length > 1;
          if (!stacked.current) move(active.current, v);
        },
        onPanResponderMove: (e, g) => {
          if (stacked.current) {
            if (g.dx === 0) return;
            // Thumbs together: dragging right takes the last of them, left the first, so they come apart.
            const cur = latest.current;
            const at = cur[active.current];
            active.current = g.dx > 0 ? cur.lastIndexOf(at!) : cur.indexOf(at!);
            stacked.current = false;
          }
          move(active.current, toValue(e.nativeEvent.locationX));
        },
        onPanResponderRelease: () => onValueCommit?.(latest.current),
        onPanResponderTerminationRequest: () => false,
      }),
    // nearest reads refs only, so it is not a dependency.
    [disabled, toValue, move, onValueCommit],
  );

  // Move first, then commit: as one optional call, a missing onValueCommit would skip the move as well.
  const commitMove = (index: number, target: number) => {
    const next = move(index, target);
    onValueCommit?.(next);
  };
  const stepBy = (index: number, delta: number) => commitMove(index, values[index]! + delta);

  // Keyboard on web (arrow keys, Home / End, Page Up / Down), like the Radix slider. Native screen readers use the actions below.
  const keyDown = (index: number) => (e: { key: string; preventDefault: () => void }) => {
    if (disabled) return;
    const jump = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
    const target = e.key === "Home" ? min : e.key === "End" ? max : jump === undefined ? undefined : values[index]! + jump;
    if (target === undefined) return;
    e.preventDefault();
    commitMove(index, target);
  };

  /** What makes an element a slider for assistive tech: the root with one thumb, each thumb in a range. */
  const sliderProps = (index: number) => ({
    role: "slider" as const,
    accessible: true,
    "aria-label": label,
    "aria-labelledby": labelledBy,
    "aria-disabled": disabled || undefined,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": values[index],
    accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => stepBy(index, e.nativeEvent.actionName === "increment" ? step : -step),
    tabIndex: (disabled ? -1 : 0) as 0 | -1,
    ...({ onKeyDown: keyDown(index) } as object),
  });

  const pct = (v: number) => (max > min ? ((v - min) / (max - min)) * 100 : 0);
  const start = range ? pct(values[0]!) : 0;
  const end = pct(values[values.length - 1]!);
  return (
    <View
      {...(range ? {} : sliderProps(0))}
      onLayout={(e: LayoutChangeEvent) => {
        width.current = e.nativeEvent.layout.width;
      }}
      // The whole row (24px+) is the hit area; the track is 6px tall inside it.
      className={cn("h-control-xs w-full justify-center", !range && focusRing, className)}
      {...responder.panHandlers}
      {...props}
    >
      <View pointerEvents="none" className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-mark">
        <View className={cn("absolute h-full", disabled ? "bg-disabled" : "bg-brand-mark")} style={{ left: `${start}%`, width: `${end - start}%` }} />
      </View>
      {values.map((v, i) => (
        // A zero-width column at the value centres the thumb on it, whatever the density's thumb size.
        <View key={i} pointerEvents="none" className="absolute w-0 items-center" style={{ left: `${pct(v)}%` }}>
          <View
            {...(range ? sliderProps(i) : {})}
            className={cn(
              "size-switch-thumb rounded-full border-2 bg-surface-1 shadow-raised",
              range && focusRing,
              disabled ? "border-line-disabled bg-disabled" : "border-line-brand",
            )}
          />
        </View>
      ))}
    </View>
  );
}
