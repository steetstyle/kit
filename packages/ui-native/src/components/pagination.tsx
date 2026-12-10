import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react-native";
import type * as React from "react";
import { Pressable, View } from "react-native";
import { cn } from "../lib/utils";
import { buttonTextVariants, buttonVariants } from "./button";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

export function Pagination({ className, "aria-label": label = "Pagination", ...props }: React.ComponentProps<typeof View>) {
  return <View role="navigation" aria-label={label} className={cn("w-full flex-row justify-center", className)} {...props} />;
}

export function PaginationContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="list" className={cn("flex-row items-center gap-1", className)} {...props} />;
}

export function PaginationItem(props: React.ComponentProps<typeof View>) {
  return <View role="listitem" {...props} />;
}

export interface PaginationLinkProps extends React.ComponentProps<typeof Pressable> {
  /** The current page: outlined and marked selected for screen readers. */
  isActive?: boolean;
  size?: "icon" | "md";
}

/** A page number: pass onPress and a <Text> child. */
export function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  const variant = isActive ? "outline" : "ghost";
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant })}>
      <Pressable role="link" aria-selected={isActive || undefined} aria-current={isActive ? "page" : undefined} className={cn(buttonVariants({ variant, size }), className)} {...props} />
    </TextClassContext.Provider>
  );
}

/** Previous page. Pass the text in the page's language ("Önceki"). */
export function PaginationPrevious({ className, children = "Previous", ...props }: PaginationLinkProps & { children?: string }) {
  return (
    <PaginationLink size="md" className={cn("gap-1 pl-2.5", className)} {...props}>
      <Icon as={ChevronLeftIcon} />
      <Text>{children}</Text>
    </PaginationLink>
  );
}

/** Next page. Pass the text in the page's language ("Sonraki"). */
export function PaginationNext({ className, children = "Next", ...props }: PaginationLinkProps & { children?: string }) {
  return (
    <PaginationLink size="md" className={cn("gap-1 pr-2.5", className)} {...props}>
      <Text>{children}</Text>
      <Icon as={ChevronRightIcon} />
    </PaginationLink>
  );
}

export function PaginationEllipsis({ className, label = "More pages", ...props }: React.ComponentProps<typeof View> & { label?: string }) {
  return (
    <View aria-label={label} className={cn("size-control-md items-center justify-center", className)} {...props}>
      <Icon as={MoreHorizontalIcon} className="text-on-surface-subtle" />
    </View>
  );
}
