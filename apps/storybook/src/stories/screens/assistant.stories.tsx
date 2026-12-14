import { AssistantApp } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

/** The assistant app (reference layout) with every page. The play functions click through it like a user would. */
const meta = {
  title: "Screens/Assistant",
  parameters: { layout: "fullscreen", bleed: true },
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

/** Compared with the reference app measured in light mode (colours included), so this one stays in light mode. */
export const Conversation: StoryObj = {
  name: "Conversation (reference measurements)",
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

/** The greeting is measured against the reference app, so it keeps the reading theme; the other stories run in every theme. */
export const NewChat: StoryObj = {
  name: "New chat",
  globals: { theme: "reading", density: "compact" },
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
    await expect(canvas.queryByRole("button", { name: "Mesajı gönder" })).toBeNull();
  },
};

export const BookingFlow: StoryObj = {
  name: "Booking flow (A2UI round trip)",
  render: () => <AssistantApp instant />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Mesajınızı yazın" }), "Yarın akşam için masa{Enter}");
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
    const dialog = await screen.findByRole("dialog", { name: "Ara" });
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
  name: "Projects page",
  globals: { theme: "reading", density: "compact" },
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

const menu = async () => {
  const m = await screen.findByRole("menu");
  await waitFor(() => expect(m).toHaveFocus());
  return m;
};

export const ProjectsSearchSort: StoryObj = {
  name: "Projects page: search, sort, group",
  render: () => <AssistantApp instant initialPage="projects" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cards = () => canvas.getAllByRole("button", { name: /Güncellendi/ }).map((b) => b.textContent);
    // The search icon opens into a box; the match ignores case and Turkish letters (“kis” finds “Kış”).
    await userEvent.click(canvas.getByRole("button", { name: "Projelerde ara" }));
    await userEvent.type(canvas.getByRole("searchbox", { name: "Projelerde ara" }), "kis");
    await expect(cards()).toHaveLength(1);
    await userEvent.keyboard("{Escape}");
    await expect(cards()).toHaveLength(3);
    // Sort: alphabetical (Turkish order), then group by type.
    await userEvent.click(canvas.getByRole("button", { name: "Projeleri sırala" }));
    await userEvent.click(within(await menu()).getByRole("menuitemradio", { name: "Alfabetik" }));
    await waitFor(() => expect(cards()[0]).toMatch(/^Çağla/));
    await userEvent.click(canvas.getByRole("button", { name: "Projeleri sırala" }));
    await userEvent.click(within(await menu()).getByRole("menuitemcheckbox", { name: "Türe göre grupla" }));
    await userEvent.keyboard("{Escape}");
    await expect(await canvas.findByRole("region", { name: "Kod projeleri" })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Sohbet projeleri" })).toBeVisible();
  },
};

export const Artifacts: StoryObj = {
  name: "Artifacts page",
  render: () => <AssistantApp instant initialPage="artifacts" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Tümü" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("button", { name: /Kahve menüsü/ })).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Seninle paylaşılan" }));
    await expect(await canvas.findByRole("button", { name: /Mağaza açılış sunumu/ })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /Kahve menüsü/ })).toBeNull();
  },
};

export const ArtifactsFilter: StoryObj = {
  name: "Artifacts page: search, filter, list view",
  render: () => <AssistantApp instant initialPage="artifacts" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Type › Slides leaves the one deck; the filter button counts the filters.
    await userEvent.click(canvas.getByRole("button", { name: "Süz ve sırala" }));
    await userEvent.click(within(await menu()).getByRole("menuitem", { name: /^Tür/ }));
    const sub = (await screen.findAllByRole("menu")).at(-1)!;
    await userEvent.click(within(sub).getByRole("menuitemcheckbox", { name: "Sunum" }));
    await userEvent.keyboard("{Escape}{Escape}");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Süz ve sırala, 1 filtre" })).toBeVisible());
    await expect(canvas.getByRole("button", { name: /Mağaza açılış sunumu/ })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /Kahve menüsü/ })).toBeNull();
    // A search with no match says so and offers to clear everything.
    await userEvent.click(canvas.getByRole("button", { name: "Çıktılarda ara" }));
    await userEvent.type(canvas.getByRole("searchbox", { name: "Çıktılarda ara" }), "şemsiye");
    await expect(canvas.getByText("Sonuç yok")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Filtreleri temizle" }));
    await expect(canvas.getByRole("button", { name: /Kahve menüsü/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Süz ve sırala" })).toBeVisible();
    // List view: one row per artifact with the date it was opened.
    await userEvent.click(canvas.getByRole("button", { name: "Liste görünümü" }));
    const rows = within(canvas.getByRole("list", { name: "Çıktı listesi" })).getAllByRole("listitem");
    await expect(rows).toHaveLength(3);
    await expect(rows[0]).toHaveTextContent("Açıldı: bugün");
    await userEvent.click(canvas.getByRole("button", { name: "Izgara görünümü" }));
    await expect(canvas.queryByRole("list", { name: "Çıktı listesi" })).toBeNull();
  },
};

export const Scheduled: StoryObj = {
  name: "Scheduled tasks page",
  render: () => <AssistantApp instant initialPage="scheduled" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Henüz zamanlanmış görev yok.")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: /Günlük özet/ })[0]!);
    const mine = canvas.getByRole("region", { name: "Görevlerin" });
    await expect(within(mine).getByText("Hafta içi 08:00")).toBeVisible();
    // Each task has a menu: pause, then remove.
    await userEvent.click(within(mine).getByRole("button", { name: "Günlük özet için seçenekler" }));
    await userEvent.click(within(await menu()).getByRole("menuitem", { name: "Duraklat" }));
    await expect(await within(mine).findByText("Duraklatıldı")).toBeVisible();
    // The filter shows the tasks Kit set up itself; the status filter narrows them.
    await userEvent.click(await canvas.findByRole("button", { name: "Görevleri süz" }));
    await userEvent.click(within(await menu()).getByRole("menuitemcheckbox", { name: /Kit'in kurduğu görevleri göster/ }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(mine).getAllByRole("button", { name: /için seçenekler/ })).toHaveLength(3));
    await expect(await canvas.findByRole("button", { name: "Görevleri süz" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(await canvas.findByRole("button", { name: "Görevleri süz" }));
    await userEvent.click(within(await menu()).getByRole("menuitemradio", { name: "Duraklatıldı" }));
    await waitFor(() => expect(within(mine).getAllByRole("button", { name: /için seçenekler/ })).toHaveLength(2));
    // Search inside the list.
    await userEvent.click(await canvas.findByRole("button", { name: "Görevlerde ara" }));
    await userEvent.type(canvas.getByRole("searchbox", { name: "Görevlerde ara" }), "özet");
    await waitFor(() => expect(within(mine).getAllByRole("button", { name: /için seçenekler/ })).toHaveLength(1));
  },
};

export const ScheduledManual: StoryObj = {
  name: "Scheduled tasks: set up manually",
  render: () => <AssistantApp instant initialPage="scheduled" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Yeni görev" }));
    const m = await menu();
    await waitFor(() => expect(within(m).getByRole("menuitem", { name: "Kit ile oluştur" })).toBeVisible());
    await userEvent.click(within(m).getByRole("menuitem", { name: "Elle kur" }));
    const dialog = await screen.findByRole("dialog", { name: "Yeni zamanlanmış görev" });
    await waitFor(() => expect(dialog).toBeVisible());
    const create = within(dialog).getByRole("button", { name: "Oluştur" });
    await expect(create).toBeDisabled();
    // Escape with a change asks before throwing it away; "Düzenlemeye devam et" keeps the form.
    const name = within(dialog).getByRole("textbox", { name: /^Ad/ });
    await waitFor(() => expect(name).toHaveFocus());
    await userEvent.type(name, "Haftalık stok özeti");
    await userEvent.keyboard("{Escape}");
    const confirm = await screen.findByRole("alertdialog", { name: "Kaydedilmemiş değişiklikler silinsin mi?" });
    await userEvent.click(within(confirm).getByRole("button", { name: "Düzenlemeye devam et" }));
    await expect(within(dialog).getByRole("textbox", { name: /^Ad/ })).toHaveValue("Haftalık stok özeti");
    await userEvent.type(within(dialog).getByRole("textbox", { name: /^Talimatlar/ }), "Depodaki ürünleri say, azalanları listele.");
    // Weekly on Tuesday, plus a repository trigger.
    await userEvent.click(within(dialog).getByRole("combobox", { name: "Sıklık" }));
    await userEvent.click(await screen.findByRole("option", { name: "Haftalık" }));
    await userEvent.click(await within(dialog).findByRole("combobox", { name: "Gün" }));
    await userEvent.click(await screen.findByRole("option", { name: "Salı" }));
    await userEvent.click(await within(dialog).findByRole("button", { name: "Tetikleyici ekle" }));
    await userEvent.click(within(await menu()).getByRole("menuitem", { name: /Depo olayı/ }));
    await expect(await within(dialog).findByRole("group", { name: "Tetikleyici: Depo olayı" })).toBeVisible();
    // Advanced settings: a repository makes it a code task.
    await userEvent.click(await within(dialog).findByRole("button", { name: "Gelişmiş ayarlar" }));
    await expect(within(dialog).getByRole("tab", { name: "Genel" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(create);
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Yeni zamanlanmış görev" })).toBeNull());
    const mine = await canvas.findByRole("region", { name: "Görevlerin" });
    await expect(within(mine).getByText("Haftalık stok özeti")).toBeVisible();
    await expect(within(mine).getByText("Her salı 09:00 · Depo: Çekme isteği açıldı")).toBeVisible();
  },
};

export const Recents: StoryObj = {
  name: "Recents page",
  render: () => <AssistantApp instant initialPage="recents" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = () => within(canvas.getByRole("list", { name: "Sohbetler" })).queryAllByRole("listitem");
    await expect(rows()).toHaveLength(5);
    await userEvent.click(canvas.getByRole("tab", { name: "Arşiv" }));
    await expect(rows()).toHaveLength(1);
    await userEvent.click(canvas.getByRole("tab", { name: "Etkin" }));
    // Search.
    await userEvent.click(canvas.getByRole("button", { name: "Sohbetlerde ara" }));
    await userEvent.type(canvas.getByRole("searchbox", { name: "Sohbetlerde ara" }), "kahve");
    await expect(rows()).toHaveLength(1);
    await userEvent.click(canvas.getByRole("button", { name: "Aramayı kapat" }));
    await expect(rows()).toHaveLength(5);
    // Select two, archive them: they move to the archive tab.
    await userEvent.click(canvas.getByRole("button", { name: "Seç" }));
    const boxes = canvas.getAllByRole("checkbox");
    await userEvent.click(boxes[0]!);
    await userEvent.click(boxes[1]!);
    await expect(canvas.getByText("2 seçildi")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Arşivle" }));
    await expect(rows()).toHaveLength(3);
    await userEvent.click(canvas.getByRole("tab", { name: "Arşiv" }));
    await expect(rows()).toHaveLength(3);
  },
};

export const Plugins: StoryObj = {
  name: "Plugins page",
  render: () => <AssistantApp instant initialPage="plugins" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Eklentilerde ara" }), "posta");
    await expect(canvas.getByRole("heading", { level: 2, name: "1 sonuç" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Posta ekle" }));
    await expect(canvas.getByRole("button", { name: "Posta kurulu" })).toHaveAttribute("aria-pressed", "true");
  },
};

export const Explore: StoryObj = {
  name: "Explore page",
  render: () => <AssistantApp instant initialPage="explore" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 3, name: "İmzalı tebrik kartı" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sonraki seçim" }));
    await expect(canvas.getByRole("heading", { level: 3, name: "Kıtaların kayması" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Önceki seçim" }));
    await userEvent.click(canvas.getByRole("button", { name: "Önceki seçim" }));
    await expect(canvas.getByRole("heading", { level: 3, name: "Ritim makinesi" })).toBeVisible();
    // A category keeps only its things: "Ekipçe kullanılanlar" stays, the creative collection's
    // "Kelime bulmacası" (personal) goes, and the featured team board stays.
    const team = canvas.getByRole("button", { name: /Ekip araçları/ });
    await userEvent.click(team);
    await expect(team).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.queryByText("Kelime bulmacası")).toBeNull();
    await expect(canvas.getByRole("heading", { level: 2, name: "Ekipçe kullanılanlar" })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 2, name: "Çeyrek hedefleri" })).toBeVisible();
    // The "Şunu arıyorum" menu sets the same filter.
    await userEvent.click(canvas.getByRole("button", { name: /ekip araçları/ }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Kişisel araçlar" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await expect(canvas.getByText("Kelime bulmacası")).toBeVisible();
    await expect(canvas.queryByRole("heading", { level: 2, name: "Çeyrek hedefleri" })).toBeNull();
    await expect(canvas.getByRole("button", { name: /Kişisel araçlar/ })).toHaveAttribute("aria-pressed", "true");
  },
};
