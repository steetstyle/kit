import { SearchDialog } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";

/**
 * The search palette (⌘K) as in the reference app: tabs by type (← →), "/" filters with chips, results with the matched letters
 * in bold, a menu per result (⌥↵ or ⋯, keys 1–6), and Tab to write a new message instead. One story per interaction.
 */
const meta = { title: "Patterns/Search palette", globals: { theme: "reading", density: "compact" } } satisfies Meta;
export default meta;

const handlers = () => ({ onOpenChange: fn(), onOpenConversation: fn(), onNewChat: fn(), onNavigate: fn(), onCreate: fn(), onCompose: fn() });
type Handlers = ReturnType<typeof handlers>;
/** The dialog fades in; under load the first checks would otherwise see it at opacity 0. */
const dialog = async () => {
  const d = await screen.findByRole("dialog", { name: "Ara" });
  await waitFor(() => expect(d).toBeVisible());
  return d;
};
const input = async () => within(await dialog()).getByRole("combobox", { name: "Ara" });
const option = async (name: string | RegExp) => within(await dialog()).findByRole("option", { name });
const selected = async () => within(await dialog()).getAllByRole("option").find((o) => o.getAttribute("aria-selected") === "true");
/** Radix moves focus into a menu a frame after it opens; keys typed before that go to the search box. */
const menuFocused = async () => {
  const menu = await screen.findByRole("menu");
  await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
  return menu;
};
/** The ⋯ of the highlighted row (pointer only, so it has no role). */
// kit-allow: a DOM selector, not a class
const resultMenu = (d: HTMLElement) => d.querySelector<HTMLElement>("[data-slot=result-menu]")!;
const menuGone = () => waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

export const Home: StoryObj = {
  name: "Recents and actions",
  render: () => <SearchDialog open {...handlers()} />,
  play: async () => {
    const d = await dialog();
    await expect(within(d).getByRole("tab", { name: "Tümü" })).toHaveAttribute("aria-selected", "true");
    await expect(within(d).getByText("Son kullanılanlar")).toBeVisible();
    await expect(await option(/Kahve menüsü: kış seçkisi/)).toBeVisible();
    for (const name of ["Yeni sohbet", "Yeni belge", "Yeni sunum", "Yeni tasarım"]) await expect(await option(name)).toBeVisible();
    // The first row is highlighted and shows its menu button.
    await expect(await selected()).toHaveTextContent("Sipariş 1042 kargo durumu");
    await expect(await selected()).toHaveAttribute("aria-keyshortcuts", "Alt+Enter");
    await expect(resultMenu(d)).toBeVisible();
    const footer = within(d.querySelector("footer")!);
    for (const hint of ["Kapat", "Tür değiştir", "Filtreler", "İşlemler", "Yaz"]) await expect(footer.getByText(hint)).toBeVisible();
  },
};

export const OpenAndCreate: StoryObj<Handlers> = {
  name: "Enter opens a result",
  args: handlers(),
  render: (args) => <SearchDialog open {...args} />,
  play: async ({ args }) => {
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onOpenConversation).toHaveBeenCalledWith(1);
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await userEvent.click(await option("Yeni sunum"));
    await expect(args.onCreate).toHaveBeenCalledWith("slides");
  },
};

export const Tabs: StoryObj = {
  name: "Tabs (← →)",
  render: () => <SearchDialog open {...handlers()} />,
  play: async () => {
    const d = await dialog();
    await userEvent.click(await input());
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(d).getByRole("tab", { name: "Çıktılar" })).toHaveAttribute("aria-selected", "true");
    // The artifacts tab is a grid of thumbnails.
    await expect(await option(/Sipariş raporu, Kasım/)).toBeVisible();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(within(d).getByRole("tab", { name: "Kod" })).toHaveAttribute("aria-selected", "true");
    await expect(within(d).getByText("Sonuç bulunamadı")).toBeVisible();
    await userEvent.click(within(d).getByRole("button", { name: "Tümünde ara" }));
    await expect(within(d).getByRole("tab", { name: "Tümü" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(within(d).getByRole("tab", { name: "Projeler" }));
    await expect(await option(/Kış kampanyası/)).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    await expect(within(d).getByRole("tab", { name: "Tümü" })).toHaveAttribute("aria-selected", "true");
  },
};

export const Filters: StoryObj = {
  name: "Filters (/)",
  render: () => <SearchDialog open {...handlers()} />,
  play: async () => {
    const d = await dialog();
    const box = await input();
    await userEvent.type(box, "/");
    for (const name of ["Sahip", "Tarih", "Tür", "Arşiv", "İşlemler"]) await expect(await option(`Filtrele: ${name}`)).toBeVisible();
    // Picking a filter asks for its value; picking a value adds a chip.
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(box).toHaveValue("tarih:");
    await expect(within(d).getByText("Geçen hafta")).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(within(d).getByRole("button", { name: "Bugün filtresini kaldır" })).toBeVisible();
    await expect(await option(/Sipariş 1042 kargo durumu/)).toBeVisible();
    await expect(within(d).queryByRole("option", { name: /İade politikası/ })).toBeNull();
    // Backspace in an empty box removes the last chip.
    await userEvent.keyboard("{Backspace}");
    await expect(within(d).queryByRole("button", { name: "Bugün filtresini kaldır" })).toBeNull();
    // Archive filter finds the archived chat.
    await userEvent.type(box, "arşiv:yalnız");
    await userEvent.keyboard("{Enter}");
    await expect(await option(/Şubat stok sayımı/)).toBeVisible();
  },
};

export const Query: StoryObj = {
  name: "Results for a query",
  render: () => <SearchDialog open {...handlers()} />,
  play: async () => {
    const d = await dialog();
    await userEvent.type(await input(), "proje");
    await expect(await option("Projeler")).toBeVisible();
    // Matched letters are bold.
    await expect(within(d).getByText("Proje", { selector: "strong" })).toBeVisible();
    // Typing a type's name offers it as a filter.
    await userEvent.click(await option(/Filtrele: Tür: Projeler/));
    await expect(within(d).getByRole("button", { name: "Projeler filtresini kaldır" })).toBeVisible();
    await expect(await option(/Müşteri destek kılavuzu/)).toBeVisible();
  },
};

export const ResultMenu: StoryObj = {
  name: "Result menu (⌥↵)",
  render: () => <SearchDialog open {...handlers()} />,
  play: async () => {
    const d = await dialog();
    await userEvent.click(await input());
    await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
    const menu = await menuFocused();
    for (const name of ["Aç", "Yeni sekmede aç", "Sabitle", "Okunmadı olarak işaretle", "Yeniden adlandır", "Sil"]) await expect(within(menu).getByRole("menuitem", { name: new RegExp(`^${name}`) })).toBeInTheDocument();
    // Number keys pick: 3 pins the chat.
    await userEvent.keyboard("3");
    await menuGone();
    await userEvent.keyboard("{ArrowDown}");
    await expect(within(d).getByLabelText("Sabitlendi")).toBeVisible();
    // The ⋯ button opens the same menu; Sil removes the row.
    await userEvent.hover(await option(/Cumartesi masa rezervasyonu/));
    await userEvent.click(resultMenu(d));
    await userEvent.click(await screen.findByRole("menuitem", { name: /^Sil/ }));
    await menuGone();
    await waitFor(() => expect(within(d).queryByRole("option", { name: /Cumartesi masa rezervasyonu/ })).toBeNull());
  },
};

export const Rename: StoryObj = {
  name: "Rename a result",
  render: () => <SearchDialog open {...handlers()} />,
  play: async () => {
    const d = await dialog();
    await userEvent.click(await input());
    await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
    await menuFocused();
    await userEvent.keyboard("5");
    await menuGone();
    const field = await within(d).findByRole("textbox", { name: "Yeni ad" });
    await userEvent.clear(field);
    await userEvent.type(field, "Kargo takibi{Enter}");
    await expect(await option(/Kargo takibi/)).toBeVisible();
  },
};

export const Compose: StoryObj<Handlers> = {
  name: "Compose (Tab)",
  args: handlers(),
  render: (args) => <SearchDialog open {...args} />,
  play: async ({ args }) => {
    const d = await dialog();
    await userEvent.type(await input(), "Şubat kampanyası için öneri");
    await userEvent.keyboard("{Tab}");
    const message = within(d).getByRole("textbox", { name: "Mesajınızı yazın" });
    await expect(message).toHaveValue("Şubat kampanyası için öneri");
    const footer = within(d.querySelector("footer")!);
    for (const hint of ["Gönder", "Dosya ya da fotoğraf ekle", "Ara"]) await expect(footer.getByText(hint, { exact: true })).toBeVisible();
    await userEvent.keyboard("{Enter}");
    await expect(args.onCompose).toHaveBeenCalledWith("Şubat kampanyası için öneri");
  },
};
