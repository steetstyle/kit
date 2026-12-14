import type { AssistantPage } from "./assistant-demo";

/**
 * Screens follow the component standard (catalog.ts): Storybook shows `Overview` first, then one story per case,
 * named after the case; the Expo catalog lists the same cases. A case is a starting state of the screen.
 */
export const ASSISTANT_CASES = {
  NewChat: {},
  Conversation: { history: true },
  Projects: { page: "projects" },
  Artifacts: { page: "artifacts" },
  Scheduled: { page: "scheduled" },
  Recents: { page: "recents" },
  Plugins: { page: "plugins" },
  Explore: { page: "explore" },
} as const satisfies Record<string, { page?: AssistantPage; history?: boolean }>;

export type AssistantCase = keyof typeof ASSISTANT_CASES;

export const SCREENS = {
  assistant: { title: "Assistant", cases: Object.keys(ASSISTANT_CASES) as AssistantCase[] },
  /** Web only: the native examples have no sign-in screen. */
  "sign-in": { title: "Sign in", cases: [] as string[], webOnly: true },
} as const;

/** The AssistantApp props for a case. */
export function assistantCase(name: AssistantCase): { initialPage?: AssistantPage; history?: boolean } {
  const c: { page?: AssistantPage; history?: boolean } = ASSISTANT_CASES[name];
  return { initialPage: c.page, history: c.history };
}
