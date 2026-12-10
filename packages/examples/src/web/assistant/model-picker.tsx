import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@kit/ui";
import { CheckIcon } from "lucide-react";
import * as React from "react";
import { MODELS } from "../../shared/chat-demo";
import { EFFORTS, OLDER_MODELS } from "../../shared/composer-demo";

/**
 * "Derin 5.5 Orta" under the composer: the model with its effort. The menu lists the models with what each is for,
 * then effort and older models in sub-menus. `sm` on the new-chat screen, `xs` in a thread.
 */
export function ModelPicker({ size, disabled }: { size: "xs" | "sm"; disabled?: boolean }) {
  const [model, setModel] = React.useState(MODELS[0]!.label);
  const [effort, setEffort] = React.useState("Orta");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size={size} disabled={disabled} aria-label={`Model: ${model} ${effort}`} className={size === "xs" ? "text-footnote" : undefined}>
          {model} <span className="text-on-surface-subtle">{effort}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} role="menuitemradio" aria-checked={m.label === model} className="py-1.5" onSelect={() => setModel(m.label)}>
            <span className="flex flex-1 flex-col">
              <span>{m.label}</span>
              <span className="text-caption text-on-surface-subtle">{m.description}</span>
            </span>
            {m.label === model ? <CheckIcon className="text-on-surface-brand" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            Efor
            <span className="ml-auto text-caption text-on-surface-subtle">{effort}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={effort} onValueChange={setEffort}>
              {EFFORTS.map((e) => (
                <DropdownMenuRadioItem key={e} value={e}>
                  {e}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Diğer modeller</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
              {OLDER_MODELS.map((m) => (
                <DropdownMenuRadioItem key={m} value={m}>
                  {m}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <p className="px-2 pt-1 pb-1.5 text-caption text-on-surface-subtle">Efor, yanıt vermeden önce ne kadar düşüneceğini belirler.</p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
