import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@kit/ui";
import { CheckIcon } from "lucide-react";
import * as React from "react";
import { MODELS } from "../../shared/chat-demo";

/** "Derin 5.5 Orta" under the composer: `sm` on the new-chat screen, `xs` in a thread. */
export function ModelPicker({ size }: { size: "xs" | "sm" }) {
  const [model, setModel] = React.useState(MODELS[0]!);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size={size} className={size === "xs" ? "text-footnote" : undefined}>
          {model.label} <span className="text-on-surface-subtle">Orta</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onSelect={() => setModel(m)}>
            <div className="flex flex-1 flex-col">
              <span>{m.label}</span>
              <span className="text-caption text-on-surface-subtle">{m.description}</span>
            </div>
            {m.id === model.id ? <CheckIcon className="text-on-surface-brand" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
