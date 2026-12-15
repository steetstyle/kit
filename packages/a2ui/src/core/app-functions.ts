// App functions: what an agent may make the app do with the parts it cannot draw (toasts, the sidebar, the command
// palette, the chat composer, navigation). The agent never sends code. It names a function the app registered and
// passes arguments, which are checked against the function's spec before the app's own code runs:
//
//   {"@call": "showToast", "args": {"title": "Rapor hazır"}}
//
// `when` decides who may start it. "immediate" functions only show or open something and may run as soon as the
// agent sends them, through an AppCall component. "userAction" functions change something (send, navigate) and run
// only from a Button's action, so the user always presses first.

export type AppArgType = "string" | "number" | "boolean" | "enum";
export interface AppArgSpec {
  type: AppArgType;
  values?: readonly string[];
  required?: boolean;
  description: string;
}
export interface AppFunctionSpec {
  description: string;
  args: Record<string, AppArgSpec>;
  when: "immediate" | "userAction";
  /** Kit components (packages/ui/src/components/<id>.tsx) this function operates; the coverage test reads it. */
  kit?: readonly string[];
}
/** A spec plus the app's implementation. `run` gets checked arguments only; a decision graph's call receives what it returns (a value or a promise). */
export interface AppFunction extends AppFunctionSpec {
  run: (args: Record<string, unknown>) => unknown;
}

const str = (description: string, required = false): AppArgSpec => ({ type: "string", description, required });
const oneOf = (values: readonly string[], description: string): AppArgSpec => ({ type: "enum", values, description });

/**
 * Kit's functions. A2uiProvider (web / native) brings a working implementation for each one Kit can do by itself on
 * that platform (toasts, announcements, copy, share, colour mode, density, the Kit sidebar, pages). The app adds the
 * rest (the chat box, its command palette) and its own; the agent is told only about the ones that work.
 */
export const KIT_APP_FUNCTIONS: Record<string, AppFunctionSpec> = {
  showToast: {
    description: "Shows a short message at the edge of the screen; it is announced to screen readers and closes by itself.",
    args: { title: str("The message.", true), description: str("A second line."), tone: oneOf(["neutral", "positive", "warning", "negative", "info"], "Default neutral.") },
    when: "immediate",
    kit: ["toast"],
  },
  announce: {
    description: "Reads a short text to screen-reader users without showing it (a result that appears elsewhere, a finished step).",
    args: { text: str("What to say.", true) },
    when: "immediate",
  },
  openSidebar: { description: "Opens the app's sidebar.", args: {}, when: "immediate", kit: ["sidebar"] },
  closeSidebar: { description: "Closes the app's sidebar.", args: {}, when: "immediate", kit: ["sidebar"] },
  toggleSidebar: { description: "Opens the app's sidebar when it is closed, closes it when it is open.", args: {}, when: "immediate", kit: ["sidebar"] },
  copyText: {
    description: "Copies text to the clipboard, and shows `confirmation` as a toast when given.",
    args: { text: str("The text to copy.", true), confirmation: str("Toast after copying, such as \"Kopyalandı\".") },
    when: "userAction",
  },
  share: {
    description: "Opens the system share sheet with a text and / or a link.",
    args: { title: str("Title of what is shared."), text: str("Text to share."), url: str("An https link to share.") },
    when: "userAction",
  },
  setColorMode: {
    description: "Switches the app to light or dark mode, or back to the system setting.",
    args: { mode: { ...oneOf(["light", "dark", "system"], "The mode."), required: true } },
    when: "userAction",
  },
  setDensity: {
    description: "Changes how dense the app is: compact (more on screen), comfortable, or touch (larger targets).",
    args: { density: { ...oneOf(["compact", "comfortable", "touch"], "The density."), required: true } },
    when: "userAction",
  },
  openCommand: {
    description: "Opens the command palette (⌘K), optionally with a search already typed.",
    args: { query: str("Text to search for.") },
    when: "userAction",
    kit: ["command"],
  },
  prefillChat: {
    description: "Puts text in the chat message box without sending it; the user edits or sends it.",
    args: { text: str("The text.", true) },
    when: "immediate",
    kit: ["chat"],
  },
  sendChatMessage: {
    description: "Sends a message in the chat as the user.",
    args: { text: str("The message.", true) },
    when: "userAction",
    kit: ["chat"],
  },
  navigate: {
    description: "Opens one of the app's pages. The app decides which paths exist and ignores the others.",
    args: { to: str("App path, such as /siparisler.", true) },
    when: "userAction",
    kit: ["page", "navigation-menu", "menubar"],
  },
  goBack: { description: "Goes back to the previous page of the app.", args: {}, when: "userAction", kit: ["page"] },
};

/** Excluded Kit components that no app function operates, with the reason. */
export const KIT_EXCLUDED_WITHOUT_FUNCTIONS: Record<string, string> = {
  resizable: "Panel sizes are the user's layout; an agent has no reason to drag them.",
  "scroll-area": "Scrolling follows focus and the user; the app scrolls to what an agent draws.",
  "context-menu": "Opens on the user's long-press or right-click at a point; there is nothing to open without one.",
  "hover-card": "Opens while the pointer rests on a link; it carries no action of its own.",
};

/** Problems with a call's arguments: missing required ones, unknown names, wrong types or values. */
export function checkAppArgs(name: string, spec: AppFunctionSpec, args: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const key of Object.keys(args)) if (!(key in spec.args)) problems.push(`${name} has no argument "${key}".`);
  for (const [key, a] of Object.entries(spec.args)) {
    const v = args[key];
    if (v === undefined || v === null || v === "") {
      if (a.required) problems.push(`${name} needs "${key}".`);
      continue;
    }
    if (a.type === "enum" ? !a.values?.includes(String(v)) : typeof v !== a.type)
      problems.push(`${name}: "${key}" must be ${a.type === "enum" ? `one of ${a.values!.join(", ")}` : `a ${a.type}`}.`);
  }
  return problems;
}

/** What an app registers per name: just the implementation (a Kit function, with Kit's spec), or a spec of its own. */
export type AppFunctionInput =
  | AppFunction["run"]
  | (Partial<AppFunctionSpec> & { run: AppFunction["run"] });

/**
 * Builds the app's function table. The app decides everything:
 * - a Kit function by name with only `run` keeps Kit's description, arguments and `when`;
 * - any field given overrides Kit's (`when: "immediate"` makes sendChatMessage run as soon as the agent sends it);
 * - a new name defines the app's own function; it needs `description` and may give `args` (default none) and `when`
 *   (default "userAction", the safe side).
 * Arguments are still checked against the final spec before `run`, and the catalog text lists the result.
 */
export function createAppFunctions(input: Record<string, AppFunctionInput | undefined>): Record<string, AppFunction> {
  const out: Record<string, AppFunction> = {};
  for (const [name, value] of Object.entries(input)) {
    if (!value) continue;
    const given = typeof value === "function" ? { run: value } : value;
    const kit = KIT_APP_FUNCTIONS[name];
    if (!kit && !given.description) throw new Error(`App function "${name}" is not a Kit function: give it a description (and args, when).`);
    out[name] = {
      description: given.description ?? kit!.description,
      args: given.args ?? kit?.args ?? {},
      when: given.when ?? kit?.when ?? "userAction",
      ...(given.kit ?? kit?.kit ? { kit: given.kit ?? kit?.kit } : {}),
      run: given.run,
    };
  }
  return out;
}

/** The functions as prompt text: name, when it may run, arguments. */
export function describeAppFunctions(functions: Record<string, AppFunctionSpec>): string {
  return Object.entries(functions)
    .map(([name, f]) => {
      const args = Object.entries(f.args)
        .map(([k, a]) => `${k}${a.required ? "" : "?"}: ${a.type === "enum" ? a.values!.join("|") : a.type}`)
        .join(", ");
      const when = f.when === "immediate" ? "runs when sent (AppCall) or from a Button" : "runs only from a Button's action";
      return `- ${name}({${args}}): ${f.description} [${when}]`;
    })
    .join("\n");
}
