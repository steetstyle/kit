"use client";

import { Slider as SliderPrimitive } from "radix-ui";
import * as React from "react";
import { cn, focusRing } from "../lib/utils";

/**
 * Pick a number (or a range with two values) on a track. Values are arrays: value={[40]}.
 * Label it with aria-label or Field; each thumb is announced with its value.
 */
export function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const thumbs = React.useMemo(() => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min]), [value, defaultValue, min]);
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:cursor-not-allowed",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-neutral-mark data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-brand-mark data-[disabled]:bg-disabled data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {thumbs.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          data-slot="slider-thumb"
          // The thumbs are the focusable sliders, so the label goes on them.
          aria-label={label}
          aria-labelledby={labelledBy}
          className={cn(
            // 16–20px thumb with an invisible 24px hit area (WCAG 2.5.8).
            "relative block size-switch-thumb shrink-0 rounded-full border-2 border-line-brand bg-surface-1 shadow-raised transition-colors after:absolute after:-inset-1",
            focusRing,
            "data-[disabled]:border-line-disabled data-[disabled]:bg-disabled",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
