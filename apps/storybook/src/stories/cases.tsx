import { caseLabel, caseNames, WEB_CASES, type ComponentId } from "@kit/examples/web";
import type { StoryObj } from "@storybook/react-vite";

/**
 * The story standard (packages/examples/src/shared/catalog.ts lists every component and case):
 * a file exports `Overview` first, then one story per case, in catalog order, named after the case.
 * The cases themselves live in @kit/examples, so the Expo catalog shows the same ones on native.
 */
function All({ id }: { id: ComponentId }) {
  return (
    <div className="flex flex-col gap-10">
      {caseNames(id, "web").map((name) => {
        const Case = WEB_CASES[id][name];
        return (
          <div key={name} role="group" aria-label={caseLabel(name)} className="flex flex-col gap-3">
            <h2 className="text-label text-on-surface-subtle">{caseLabel(name)}</h2>
            <Case />
          </div>
        );
      })}
    </div>
  );
}

export const overview = (id: ComponentId, extra: Partial<StoryObj> = {}): StoryObj => ({ render: () => <All id={id} />, ...extra });

export function story(id: ComponentId, name: string, extra: Partial<StoryObj> = {}): StoryObj {
  const Case = WEB_CASES[id][name];
  if (!Case) throw new Error(`${id} has no case "${name}"`);
  return { render: () => <Case />, ...extra };
}
