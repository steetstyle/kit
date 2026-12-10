import { AssistantApp } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

/** The assistant app (reference layout) with every page. The play functions click through it like a user would. */
const meta = {
  title: "Screens/Assistant",
  parameters: { layout: "fullscreen", bleed: true },
  globals: { theme: "reading", density: "compact" },
} satisfies Meta;
export default meta;

import REFERENCE from "./assistant-reference.json";

/** Waits out colour transitions (the theme switches when the story mounts), then compares computed styles. */
function expectStyle(el: Element, expected: Record<string, string>, what: string) {
  return waitFor(() => {
    const cs = getComputedStyle(el);
    const actual = Object.fromEntries(Object.keys(expected).map((k) => [k, cs.getPropertyValue(k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`))]));
    expect(actual, what).toEqual(expected);
  });
}

const KIT = REFERENCE.kit;
const strip = ({ $why: _, ...v }: Record<string, string>) => v;

export const Conversation: StoryObj = {
  globals: { theme: "reading", mode: "light", density: "compact" },
  render: () => <AssistantApp history instant />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thread = canvas.getByRole("log", { name: "Sohbet" });
    await expectStyle(thread.parentElement!, REFERENCE.page, "page background");
    await expectStyle(thread, REFERENCE.thread, "thread padding");
    // kit-allow: DOM query selector, not a class
    const sidebar = canvasElement.querySelector('[data-slot="sidebar"]')!;
    await expectStyle(sidebar, REFERENCE.sidebar, "sidebar");

    // kit-allow: DOM query selector, not a class
    const messages = thread.querySelectorAll('[data-slot="chat-message"]');
    await expect(messages.length).toBe(4);
    for (const m of messages) await expectStyle(m, REFERENCE.column, "message column");
    await expectStyle(messages[0], REFERENCE.userMessage, "user message spacing");
    await expectStyle(messages[1], REFERENCE.assistantMessage, "assistant message spacing");

    // kit-allow: DOM query selector, not a class
    const bubble = messages[0].querySelector('[data-slot="chat-message-content"]')!;
    await expect(bubble).toHaveTextContent("Siparişim nerede?");
    await expectStyle(bubble, { ...REFERENCE.userBubble, ...strip(KIT.userBubble) }, "user bubble");
    await expect(bubble.getBoundingClientRect().right).toBeCloseTo(messages[0].getBoundingClientRect().right - 16, 0);

    // kit-allow: DOM query selector, not a class
    const reply = messages[1].querySelector('[data-slot="chat-message-content"]')!;
    await expectStyle(reply, { ...REFERENCE.assistantText, ...strip(KIT.assistantText) }, "assistant text");
    await expect(getComputedStyle(reply).fontFamily).toMatch(/^(ui-serif|Georgia)/);

    // kit-allow: DOM query selector, not a class
    const composer = canvasElement.querySelector('[data-slot="chat-composer"]')!;
    await expectStyle(composer, REFERENCE.composer, "composer");
    await expect(composer.getBoundingClientRect().height).toBe(REFERENCE.composerHeight.inline);
    await expectStyle(canvas.getByRole("textbox", { name: "Yanıtla" }), REFERENCE.composerInput, "composer text");
    const send = canvas.getByRole("button", { name: "Mesajı gönder" }).getBoundingClientRect();
    await expect({ width: send.width, height: send.height }, "send").toEqual(REFERENCE.iconButton);
    const action = canvas.getAllByRole("button", { name: "Kopyala" })[0].getBoundingClientRect();
    await expect({ width: action.width, height: action.height }, "message action").toEqual(REFERENCE.messageAction);
    await expectStyle(canvas.getByRole("button", { name: /^Ara/ }), REFERENCE.navItem, "sidebar row");
    await expectStyle(canvas.getByRole("button", { name: "Kargoyu izle" }), REFERENCE.brand, "primary button fill");

    // A2UI surfaces render inside the replies.
    await expect(canvas.getByRole("heading", { name: "Sipariş no. 1042" })).toBeVisible();
    await expect(canvas.getByText("2 × Çekirdek kahve, 250 g")).toBeVisible();
    await expect(canvas.getByText(/Kargoda · tahmini teslim 12 Aralık Cumartesi/)).toBeVisible();
  },
};

export const Phone: StoryObj = {
  name: "Conversation (phone width)",
  globals: { theme: "reading", mode: "light", density: "compact" },
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div className="w-96">
      <AssistantApp history instant />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("textbox", { name: "Yanıtla" });
    // One empty line: the box does not keep a height measured before it had its width.
    await waitFor(() => expect(box.getBoundingClientRect().height).toBeLessThanOrEqual(21));
  },
};

export const NewChat: StoryObj = {
  name: "New chat (dark)",
  globals: { theme: "reading", mode: "dark", density: "compact" },
  render: () => <AssistantApp instant />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heading = canvas.getByRole("heading", {
      level: 1,
      name: "Günaydın, Şule",
    });
    await expect(heading).toBeVisible();
    await expectStyle(heading, REFERENCE.greeting, "greeting");
    // kit-allow: DOM query selector, not a class
    const composer = canvasElement.querySelector('[data-slot="chat-composer"]')!;
    await expect(composer.getBoundingClientRect().height).toBe(REFERENCE.composerHeight.stacked);
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeDisabled();
  },
};

export const BookingFlow: StoryObj = {
  name: "Booking flow (A2UI round trip)",
  globals: { theme: "reading" },
  render: () => <AssistantApp instant />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Size nasıl yardımcı olabilirim?" }), "Yarın akşam için masa{Enter}");
    await expect(await canvas.findByRole("heading", { name: "Masa ayırt" })).toBeVisible();
    const confirm = canvas.getByRole("button", { name: "Rezervasyonu onayla" });
    await expect(confirm).toBeDisabled();
    await userEvent.type(canvas.getByRole("textbox", { name: "Ad soyad" }), "Çağla Işık");
    await userEvent.click(canvas.getByRole("radio", { name: "4" }).closest("button") ?? canvas.getByText("4", { selector: "button" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Teras masası olsun" }));
    await userEvent.click(confirm);
    await waitFor(() => expect(canvas.getByText(/Rezervasyonunuz alındı/)).toBeVisible());
    await expect(canvas.getByText(/Çağla Işık/, { selector: "strong" })).toBeVisible();
    await expect(canvas.getByText(/4 kişi, teras/)).toBeVisible();
  },
};

export const Navigation: StoryObj = {
  name: "Sidebar: navigate, search, collapse",
  globals: { theme: "reading", mode: "light", density: "compact" },
  render: () => <AssistantApp instant />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sidebar = () => canvas.queryByRole("complementary", { name: "Kenar çubuğu" });
    // Every main link opens its page and marks itself current.
    for (const [link, title] of [
      ["Projeler", "Projeler"],
      ["Çıktılar", "Çıktılar"],
      ["Zamanlanmış", "Zamanlanmış görevler"],
      ["Eklentiler", "Eklentiler"],
      ["Tümünü gör", "Son sohbetler"],
    ] as const) {
      const button = within(sidebar()!).getByRole("button", {
        name: new RegExp(`^${link}`),
      });
      await userEvent.click(button);
      await expect(canvas.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(button).toHaveAttribute("aria-current", "page");
    }
    // A recent chat opens the conversation.
    await userEvent.click(within(sidebar()!).getByRole("button", { name: "İade politikası" }));
    await expect(await canvas.findByText("İade süresi kaç gün?")).toBeVisible();
    // ⌘K opens the search; picking a conversation opens it.
    await userEvent.keyboard("{Meta>}k{/Meta}");
    const dialog = await screen.findByRole("dialog", {
      name: "Sohbetlerde ara",
    });
    await userEvent.type(within(dialog).getByRole("combobox"), "kahve");
    await userEvent.click(within(dialog).getByRole("option", { name: /Kahve önerileri/ }));
    await expect(await canvas.findByText("Sabahları ne içmeliyim?")).toBeVisible();
    // "Yeni sohbet" goes back to the greeting.
    await userEvent.click(within(sidebar()!).getByRole("button", { name: /^Yeni sohbet/ }));
    await expect(canvas.getByRole("heading", { level: 1, name: "Günaydın, Şule" })).toBeVisible();
    // The recents group folds.
    await userEvent.click(within(sidebar()!).getByRole("button", { name: "Son sohbetler" }));
    await expect(within(sidebar()!).queryByRole("button", { name: "İade politikası" })).toBeNull();
    // Closing the sidebar leaves a toggle in the top bar to open it again.
    await userEvent.click(within(sidebar()!).getByRole("button", { name: "Kenar çubuğunu daralt" }));
    await expect(sidebar()).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Kenar çubuğunu aç" }));
    await expect(sidebar()).toBeVisible();
  },
};

export const Projects: StoryObj = {
  name: "Projeler",
  render: () => <AssistantApp instant initialPage="projects" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("heading", { level: 1, name: "Projeler" });
    await expectStyle(title, REFERENCE.pageTitle, "page title");
    // The column is 960px plus 24px padding each side, centred in the main area (96px in at 1440px wide, like the reference app).
    const main = canvas.getByRole("main").getBoundingClientRect();
    const expected = (main.width - Math.min(main.width, REFERENCE.pageColumn.width + 48)) / 2 + 24;
    await expect(title.getBoundingClientRect().x - main.x).toBeCloseTo(expected, 0);
    await userEvent.click(canvas.getByRole("button", { name: "Yeni proje" }));
    await expect(canvas.getByText("Adsız proje")).toBeVisible();
  },
};

export const Artifacts: StoryObj = {
  name: "Çıktılar",
  render: () => <AssistantApp instant initialPage="artifacts" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Tümü" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("button", { name: /Kahve menüsü/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Seninle paylaşılan" }));
    await expect(canvas.getByText("Henüz seninle paylaşılan çıktı yok")).toBeVisible();
  },
};

export const Scheduled: StoryObj = {
  name: "Zamanlanmış",
  render: () => <AssistantApp instant initialPage="scheduled" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Henüz zamanlanmış görev yok.")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: /Günlük özet/ })[0]!);
    await expect(canvas.getByRole("button", { name: "Kaldır" })).toBeVisible();
    // "Yeni görev" opens a menu: start from a chat or set it up by hand.
    await userEvent.click(canvas.getByRole("button", { name: "Yeni görev" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(within(menu).getByRole("menuitem", { name: "Sohbetle oluştur" })).toBeVisible());
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Elle kur" }));
    await waitFor(() => expect(canvas.getByRole("tab", { name: "Şablonlar" })).toHaveAttribute("aria-selected", "true"));
  },
};

export const Recents: StoryObj = {
  name: "Son sohbetler",
  render: () => <AssistantApp instant initialPage="recents" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Sohbetler" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    await userEvent.click(canvas.getByRole("tab", { name: "Arşiv" }));
    await expect(within(canvas.getByRole("list", { name: "Sohbetler" })).getAllByRole("listitem")).toHaveLength(1);
  },
};

export const Plugins: StoryObj = {
  name: "Eklentiler",
  render: () => <AssistantApp instant initialPage="plugins" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Eklentilerde ara" }), "posta");
    await expect(canvas.getByRole("heading", { level: 2, name: "1 sonuç" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Posta ekle" }));
    await expect(canvas.getByRole("button", { name: "Posta kurulu" })).toHaveAttribute("aria-pressed", "true");
  },
};
