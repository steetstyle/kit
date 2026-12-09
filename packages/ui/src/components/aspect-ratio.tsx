"use client";

import { AspectRatio as AspectRatioPrimitive } from "radix-ui";
import type * as React from "react";

/** Keeps its child at `ratio` (width / height), e.g. 16 / 9 for video. */
export function AspectRatio(props: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}
