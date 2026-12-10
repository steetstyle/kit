import { cn, focusRing } from "@kit/ui";
import type { Artifact } from "../../shared/assistant-demo";

/** An artifact as a thumbnail card: a miniature of the document, then its title and date. */
export function ArtifactCard({ artifact, className }: { artifact: Artifact; className?: string }) {
  return (
    <button type="button" className={cn("group flex flex-col gap-2 rounded-xl text-left", focusRing, className)}>
      <span className="flex aspect-4/3 w-full items-end overflow-hidden rounded-xl bg-surface-3 px-5 pt-5 transition-colors group-hover:bg-neutral-subtle">
        <span className="flex h-full w-full flex-col gap-1.5 rounded-t-md bg-surface-popover p-4 shadow-raised">
          <span className="font-heading text-body-lg text-on-surface">{artifact.preview[0]}</span>
          {artifact.preview.slice(1).map((line) => (
            <span key={line} className="text-caption text-on-surface-subtle">
              {line}
            </span>
          ))}
        </span>
      </span>
      <span className="flex flex-col px-1">
        <span className="truncate text-body-md text-on-surface">{artifact.title}</span>
        <span className="text-caption text-on-surface-subtle">{artifact.date}</span>
      </span>
    </button>
  );
}
