# Kit UI for AI agents

You are working in a product that uses Kit UI: one token file, shadcn-style components for React (`@kit/ui`) and React Native (`@kit/ui-native`). This file ships with `@kit/tokens`; it is the only Kit file to read at session start.

The person you work for and the people who use the screen come first. Kit is a floor, not a ceiling: where it helps, use it; where it makes a screen worse, say so and do the better thing as described below.

## Three levels

| Level | What | How strict |
|---|---|---|
| 1. Tokens | Colour, size, spacing, radius, type, shadow | **Required.** Checked by `npx kit-check <source folders>`. |
| 2. Components | Button, Dialog, Select, Field … | **Default.** Use one when it fits; leave it with a reason when it does not. |
| 3. Screens and layout | Page structure, flow | **Free.** The example screens are one good answer, not templates. |

When instructions disagree: what the user asks now, then the product's own rules, then this file. A level 1 exception needs the user's request or a technical necessity, never taste.

## Level 1: tokens

Class = Tailwind utility + role name. The same classes work on web (Tailwind v4) and native (NativeWind).

| Job | Write | Not |
|---|---|---|
| Fill | `bg-surface-1`, `bg-surface-2`, `bg-brand`, `bg-negative-subtle` | `bg-zinc-100`, `bg-[#2f54ff]`, `bg-white` |
| Text, icon | `text-on-surface`, `text-on-surface-subtle`, `text-on-surface-subtlest` | `text-gray-500`, `text-black` |
| On a fill | `bg-brand text-on-brand`, `bg-negative text-on-negative`, `bg-inverse text-on-inverse` | `bg-brand text-white` |
| Line | `border-line` (decorative), `border-line-input` (fields), `border-line-control` (checkbox, outline button) | `border-gray-200` |
| Hover, pressed | filled: `hover:bg-brand-hover active:bg-brand-pressed`; everything else: `hover:bg-overlay-hover active:bg-overlay-pressed` | `hover:bg-gray-100`, `hover:opacity-90` |
| Disabled | `disabled:bg-disabled disabled:text-on-disabled disabled:border-line-disabled` | `disabled:opacity-50` |
| Selected | `bg-selected` | `bg-blue-50` |
| Focus | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus` | `ring-blue-500` |
| Control size | `h-control-md`, `size-control-sm`, `size-icon-md`, `size-check` | `h-10`, `h-[40px]` |
| Padding / gaps that follow density | `p-inset-card`, `px-inset-control`, `p-inset-dialog`, `gap-stack-page`, `gap-stack-form` | `p-6` on a card |
| Radius | `rounded-sm`, `rounded-md` (controls), `rounded-lg` (cards), `rounded-xl` (dialogs) | `rounded-[10px]` |
| Type | `text-body-md` (default), `text-label`, `text-caption`, `text-heading-sm/md/lg`, `text-display`, `text-code` | `text-sm`, `leading-5` |
| Shadow | `shadow-raised`, `shadow-overlay` (menus, popovers), `shadow-modal` (dialogs) | `shadow-md` |

The reasons, so you can decide cases the table misses:

- **Roles, not values.** A theme (`data-theme` on web, `ThemeProvider` on native) and the mode (light / dark) change the values behind the roles. A raw colour stays behind and breaks in dark mode or in another theme. No `dark:` classes.
- **The family is in the name.** Fills have no prefix (`bg-`); text and icons are `on-*` (`text-`); lines are `line-*` (`border-`, `outline-`, `ring-`, `divide-`). Never borrow a role from another family because its value matches.
- **Content is named after its fill.** `text-on-brand` goes on `bg-brand*`, `on-surface*` on light fills. kit-check reports a wrong pair; the token build measures every allowed pair (4.5:1 text, 3:1 lines and marks) in every theme and mode.
- **Marks carry no text.** Slider range, progress, switch track and dots use `bg-brand-mark` on `bg-neutral-mark`.
- **Disabled is a colour.** Opacity fails contrast on tinted surfaces.
- **Shadow means elevation.** Cards, inputs and tables are flat.
- **No `uppercase` / `lowercase` / `capitalize`.** They break Turkish (i → İ, ı → I). Write the text in the case you want.
- **Targets are at least 24×24px** (WCAG 2.2). Sizes come from the density tokens; never hard-code a height to fix density.
- Layout may use Tailwind's numeric scale (`w-64`, `grid-cols-3`, `gap-4` between unrelated blocks). Never an arbitrary value.

Do not read `TOKENS.md` top to bottom. Write the screen, run `npx kit-check src`, fix what it lists; most findings name the replacement. To find one token: `grep -i warning node_modules/@kit/tokens/dist/TOKENS.md`.

A token you need does not exist: use the closest one of the right family and report the gap.

shadcn's own names (`bg-primary`, `text-muted-foreground`, `border-input`) resolve to roles, so pasted shadcn code looks right; new code uses roles.

## Level 2: components

Look before you build: `@kit/ui` (web) and `@kit/ui-native` (native) export the same components with the same props (`Button variant="outline" size="sm"`). Outside the monorepo, add them with `npx shadcn@latest add <registry>/r/<name>.json`; `CATALOG.md` in the registry lists them.

On native, every string sits inside `<Text>`, and icons are `<Icon as={XIcon} />`; both take their colour from the parent component.

Use the Kit piece when it does the job: its accessibility, keyboard behaviour and states are tested. Leave it when a wrapper cannot add what the screen needs, when nothing fits, or when it would make the screen worse; say why. Do not leave it because writing a new one is quicker, and do not restyle a component until it no longer looks like the family.

## Level 3: screens

Start from the user's problem, not the nearest example. Reuse an example when the task really is the same. Say in one sentence where you departed from the usual shape and why.

## Leaving the path

Deviating is allowed; hiding it is not.

- A level 1 exception gets `// kit-allow: <reason>` on the line above. The reason is a necessity or the user's request ("chart library needs a hex"), not "looks better".
- A changed or replaced component gets a one-line comment at the top saying what differs and why.
- Never turn kit-check off or loosen it to get a green run.

## Report back

At the end, list only what applies: `kit-allow` exceptions and why; components you changed or replaced and what was missing; tokens or components you needed and Kit does not have.
