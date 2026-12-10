import * as React from "react";
import { type LayoutChangeEvent, PanResponder, View } from "react-native";
import { useControllable } from "../lib/use-controllable";
import { cn, focusRing } from "../lib/utils";

export interface SliderProps extends Omit<React.ComponentProps<typeof View>, "children"> {
  /** Same shape as the web Slider: an array. Native draws one thumb, for value[0]. */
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
 * Pick a number on a track: drag the thumb or tap the track. Screen readers adjust it by `step`
 * (swipe up / down on iOS, volume keys on Android). Label it with aria-label or Field.
 */
export function Slider({ className, value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, disabled = false, ...props }: SliderProps) {
  const [values, setValues] = useControllable(value, defaultValue ?? [min], onValueChange);
  const current = clamp(values[0] ?? min, min, max);
  const width = React.useRef(0);
  const latest = React.useRef(current);
  latest.current = current;

  const toValue = React.useCallback(
    (x: number) => {
      const ratio = width.current > 0 ? clamp(x / width.current, 0, 1) : 0;
      return clamp(Math.round((min + ratio * (max - min)) / step) * step, min, max);
    },
    [min, max, step],
  );
  const update = React.useCallback(
    (next: number) => {
      if (next !== latest.current) setValues([next]);
    },
    [setValues],
  );

  const responder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: () => !disabled,
        onPanResponderGrant: (e) => update(toValue(e.nativeEvent.locationX)),
        onPanResponderMove: (e) => update(toValue(e.nativeEvent.locationX)),
        onPanResponderRelease: () => onValueCommit?.([latest.current]),
        onPanResponderTerminationRequest: () => false,
      }),
    [disabled, toValue, update, onValueCommit],
  );

  // Keyboard on web (arrow keys, Home / End, Page Up / Down), like the Radix slider. Native screen readers use the actions below.
  const onKeyDown = (e: { key: string; preventDefault: () => void }) => {
    if (disabled) return;
    const jump = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
    const next = e.key === "Home" ? min : e.key === "End" ? max : jump === undefined ? undefined : clamp(current + jump, min, max);
    if (next === undefined) return;
    e.preventDefault();
    update(next);
    onValueCommit?.([next]);
  };

  const percent = max > min ? ((current - min) / (max - min)) * 100 : 0;
  return (
    <View
      role="slider"
      accessible
      aria-disabled={disabled || undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={current}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        const delta = e.nativeEvent.actionName === "increment" ? step : -step;
        const next = clamp(current + delta, min, max);
        update(next);
        onValueCommit?.([next]);
      }}
      tabIndex={disabled ? -1 : 0}
      {...({ onKeyDown } as object)}
      onLayout={(e: LayoutChangeEvent) => {
        width.current = e.nativeEvent.layout.width;
      }}
      // The whole row (24px+) is the hit area; the track is 6px tall inside it.
      className={cn("h-control-xs w-full justify-center", focusRing, className)}
      {...responder.panHandlers}
      {...props}
    >
      <View pointerEvents="none" className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-mark">
        <View className={cn("h-full", disabled ? "bg-disabled" : "bg-brand-mark")} style={{ width: `${percent}%` }} />
      </View>
      {/* A zero-width column at the value centres the thumb on it, whatever the density's thumb size. */}
      <View pointerEvents="none" className="absolute w-0 items-center" style={{ left: `${percent}%` }}>
        <View
          className={cn(
            "size-switch-thumb rounded-full border-2 bg-surface-1 shadow-raised",
            disabled ? "border-line-disabled bg-disabled" : "border-line-brand",
          )}
        />
      </View>
    </View>
  );
}
