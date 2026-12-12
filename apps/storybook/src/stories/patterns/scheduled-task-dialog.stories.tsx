import { ScheduledTaskDialog } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";

/**
 * "Elle kur": a scheduled task set up by hand, as in the reference app. Name and instructions, permission mode and model, one or more
 * triggers (schedule, repository event, API) and advanced settings. Closing it with changes asks first.
 */
const meta = { title: "Patterns/Scheduled task dialog" } satisfies Meta;
export default meta;

const handlers = () => ({ onOpenChange: fn(), onCreate: fn(), onSetUpWithKit: fn() });
type Handlers = ReturnType<typeof handlers>;
const dialog = async () => {
  const d = await screen.findByRole("dialog", { name: "Yeni zamanlanmış görev" });
  await waitFor(() => expect(d).toBeVisible());
  return d;
};

/** The empty form: "Oluştur" waits for a name and instructions. */
export const Empty: StoryObj<Handlers> = {
  args: handlers(),
  render: (args) => <ScheduledTaskDialog open {...args} />,
  play: async () => {
    const d = await dialog();
    await expect(within(d).getByRole("textbox", { name: /^Ad/ })).toHaveFocus();
    await expect(within(d).getByRole("button", { name: "Oluştur" })).toBeDisabled();
    await expect(within(d).getByRole("combobox", { name: "Sıklık" })).toHaveTextContent("Günlük");
  },
};

/** Every trigger kind, the frequencies that add a day, and the advanced tabs. */
export const Triggers: StoryObj<Handlers> = {
  args: handlers(),
  render: (args) => <ScheduledTaskDialog open {...args} />,
  play: async ({ args }) => {
    const d = await dialog();
    await userEvent.type(within(d).getByRole("textbox", { name: /^Ad/ }), "Aylık fatura özeti");
    await userEvent.type(within(d).getByRole("textbox", { name: /^Talimatlar/ }), "Ödenmemiş faturaları çıkar.");
    await userEvent.click(within(d).getByRole("combobox", { name: "Sıklık" }));
    await userEvent.click(await screen.findByRole("option", { name: "Aylık" }));
    await userEvent.click(await within(d).findByRole("combobox", { name: "Ayın günü" }));
    await userEvent.click(await screen.findByRole("option", { name: "15. gün" }));
    // The permission mode changes the note under it.
    await userEvent.click(await within(d).findByRole("button", { name: "İzin modu: Otomatik" }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: /^Elle/ }));
    await expect(await within(d).findByText(/her araç ve bağlayıcı işleminden önce onayınızı bekler/)).toBeVisible();
    // A second trigger: an API call; it can be removed again.
    await userEvent.click(await within(d).findByRole("button", { name: "Tetikleyici ekle" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /^API/ }));
    await expect(await within(d).findByRole("group", { name: "Tetikleyici: API" })).toBeVisible();
    await userEvent.click(within(d).getByRole("button", { name: "Tetikleyiciyi kaldır" }));
    await expect(within(d).queryByRole("group", { name: "Tetikleyici: API" })).toBeNull();
    // Advanced settings: notifications.
    await userEvent.click(within(d).getByRole("button", { name: "Gelişmiş ayarlar" }));
    await userEvent.click(within(d).getByRole("tab", { name: "Bildirimler" }));
    await userEvent.click(within(d).getByRole("switch", { name: "Hata olursa e-posta gönder" }));
    await userEvent.click(within(d).getByRole("button", { name: "Oluştur" }));
    await expect(args.onCreate).toHaveBeenCalledWith(expect.objectContaining({ title: "Aylık fatura özeti", permission: "manual" }));
    const task = args.onCreate.mock.calls[0]![0];
    await expect(task.triggers).toHaveLength(1);
    await expect(task.triggers[0]).toMatchObject({ frequency: "monthly", day: 14 });
  },
};

/** Closing with changes asks first; "Sil" closes, "Düzenlemeye devam et" keeps the form. */
export const DiscardChanges: StoryObj<Handlers> = {
  args: handlers(),
  render: (args) => <ScheduledTaskDialog open {...args} />,
  play: async ({ args }) => {
    const d = await dialog();
    await userEvent.type(within(d).getByRole("textbox", { name: /^Ad/ }), "Taslak");
    await userEvent.click(within(d).getByRole("button", { name: "Vazgeç" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Kaydedilmemiş değişiklikler silinsin mi?" });
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(within(confirm).getByRole("button", { name: "Sil" }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};
