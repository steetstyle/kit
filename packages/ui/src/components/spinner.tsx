import { Loader2Icon } from "lucide-react";
import type * as React from "react";
import { cn } from "../lib/utils";

export function Spinner({ className, ...props }: React.ComponentProps<typeof Loader2Icon>) {
  return <Loader2Icon role="status" aria-label="Loading" className={cn("size-icon-md animate-spin", className)} {...props} />;
}
