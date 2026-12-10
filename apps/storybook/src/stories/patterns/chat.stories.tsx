import { ChatScreen } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Patterns/Chat", parameters: { layout: "fullscreen" }, globals: { theme: "reading" } } satisfies Meta;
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
  render: () => <ChatScreen history instant />,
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
      <ChatScreen history instant />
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
  render: () => <ChatScreen instant />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heading = canvas.getByRole("heading", { level: 1, name: "Günaydın, Şule" });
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
  render: () => <ChatScreen instant />,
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
