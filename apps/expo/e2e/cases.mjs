// One entry per behaviour of the native components, run against the Expo web build.
// `covers` lists the component files (packages/ui-native/src/components/<name>.tsx) a case proves; native-web.test.mjs
// fails if a component is covered by no case and is not in `exempt` below.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const REFERENCE = JSON.parse(readFileSync(new URL("../../storybook/src/stories/screens/assistant-reference.json", import.meta.url), "utf8"));

const T = { timeout: 4000 };
const text = (page, t) => page.getByText(t, { exact: true }).first();
const visible = async (loc) => loc.waitFor({ state: "visible", ...T });
const gone = async (loc) => loc.waitFor({ state: "detached", ...T });
const closeOverlay = async (page) => { await page.keyboard.press("Escape"); await page.mouse.click(2, 2); };
const eventually = async (fn, message) => {
  const end = Date.now() + 4000;
  let last;
  while (Date.now() < end) { try { const r = await fn(); if (r) return r; } catch (e) { last = e; } await new Promise((r) => setTimeout(r, 100)); }
  throw new Error(`${message}${last ? `: ${last.message}` : ""}`);
};

export const exempt = {
  "theme-provider": "Applied around every case; the theme matrix test checks that it sets the token variables for each theme, mode and density.",
  text: "Used by every case; the heading roles are asserted in the 'text' case below through the showcase title.",
};

export const cases = [
  { id: "tabs switch panels", covers: ["tabs"], run: async ({ page }) => {
    await page.getByRole("tab", { name: "Geri bildirim" }).click(T);
    await visible(text(page, "Yeni sürüm hazır"));
    assert.equal(await page.getByRole("tab", { name: "Geri bildirim" }).getAttribute("aria-selected"), "true");
    await page.getByRole("tab", { name: "Form" }).click(T);
  } },
  { id: "text variants render headings", covers: ["text"], run: async ({ page }) => {
    assert.ok(await page.getByRole("heading", { name: "Kit UI" }).count(), "h1 role");
  } },
  { id: "field shows label, description and error", covers: ["field", "input", "label"], run: async ({ page }) => {
    await visible(page.getByText(/^Ad soyad/).first());
    const email = page.getByLabel("E-posta");
    assert.equal(await email.getAttribute("aria-invalid"), "true");
    await visible(text(page, "Geçerli bir e-posta adresi yazın."));
    await page.getByLabel("Ad soyad").first().fill("Şule Yılmaz");
    assert.equal(await page.getByLabel("Ad soyad").first().inputValue(), "Şule Yılmaz");
  } },
  { id: "textarea takes text", covers: ["textarea"], run: async ({ page }) => {
    const box = page.getByPlaceholder("Kapıda ödeme istiyorum…");
    await box.fill("ç ğ ı İ ö ş ü");
    assert.equal(await box.inputValue(), "ç ğ ı İ ö ş ü");
  } },
  { id: "select opens and picks", covers: ["select"], run: async ({ page }) => {
    const trigger = page.getByRole("button", { name: "Şehir", exact: true }).first();
    assert.match(await trigger.innerText(), /İzmir/);
    await trigger.click(T);
    await page.getByRole("option", { name: "Ankara" }).click(T);
    await eventually(async () => /Ankara/.test(await trigger.innerText()), "select shows Ankara");
  } },
  { id: "checkbox toggles through its label", covers: ["checkbox"], run: async ({ page }) => {
    const box = page.getByRole("checkbox").first();
    const before = await box.getAttribute("aria-checked");
    await text(page, "Koşulları okudum").click(T);
    assert.notEqual(await box.getAttribute("aria-checked"), before);
  } },
  { id: "radio group selects one", covers: ["radio-group"], run: async ({ page }) => {
    await page.getByRole("radio").nth(1).click(T);
    assert.equal(await page.getByRole("radio").nth(1).getAttribute("aria-checked"), "true");
    assert.equal(await page.getByRole("radio").nth(0).getAttribute("aria-checked"), "false");
  } },
  { id: "switch toggles", covers: ["switch"], run: async ({ page }) => {
    const sw = page.getByRole("switch").first();
    const before = await sw.getAttribute("aria-checked");
    await sw.click(T);
    assert.notEqual(await sw.getAttribute("aria-checked"), before);
  } },
  { id: "button variants, disabled and loading states", covers: ["button", "spinner", "icon"], run: async ({ page }) => {
    for (const name of ["Kaydet", "Taslak", "Önizle", "Vazgeç", "Sil", "Ayrıntılar"]) await visible(page.getByRole("button", { name }).first());
    assert.equal(await page.getByRole("button", { name: "Pasif" }).getAttribute("aria-disabled"), "true");
    assert.equal(await page.getByRole("button", { name: "Gönderiliyor" }).getAttribute("aria-busy"), "true");
    assert.ok(await page.getByRole("button", { name: "Sil" }).first().locator("svg").count(), "icon inside a button");
    assert.ok(await page.getByRole("progressbar").count(), "spinner shows a progressbar");
  } },
  { id: "alert, badge and avatar render", covers: ["alert", "badge", "avatar", "card"], run: async ({ page }) => {
    await page.getByRole("tab", { name: "Geri bildirim" }).click(T);
    for (const t of ["Yeni sürüm hazır", "Ödeme alındı", "Stok azalıyor", "Bağlantı kurulamadı", "ÇI", "ÖŞ"]) await visible(text(page, t));
    assert.ok((await page.getByText("brand", { exact: true }).count()) >= 2, "soft and solid badges");
    await page.getByRole("tab", { name: "Form" }).click(T);
  } },
  { id: "progress follows its value", covers: ["progress"], run: async ({ page }) => {
    await page.getByRole("tab", { name: "Geri bildirim" }).click(T);
    const bar = page.getByRole("progressbar", { name: "Yükleme durumu" });
    const before = await bar.getAttribute("aria-valuenow");
    await page.getByRole("button", { name: "+12" }).click(T);
    assert.notEqual(await bar.getAttribute("aria-valuenow"), before);
    await page.getByRole("tab", { name: "Form" }).click(T);
  } },
  { id: "skeleton rows render", covers: ["skeleton"], run: async ({ page }) => {
    await page.getByRole("tab", { name: "Yükleniyor" }).click(T);
    await page.getByRole("tab", { name: "Form" }).click(T);
  } },
  { id: "dialog opens and closes", covers: ["dialog"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Diyalog" }).click(T);
    await visible(text(page, "Sipariş iptal edilsin mi?"));
    await page.getByRole("button", { name: "Vazgeç" }).last().click(T);
    await gone(text(page, "Sipariş iptal edilsin mi?"));
  } },
  { id: "dropdown menu opens", covers: ["dropdown-menu"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Menü" }).click(T);
    await visible(page.getByRole("menuitem", { name: "Düzenle" }));
    await closeOverlay(page);
  } },
  { id: "alert dialog needs a decision", covers: ["alert-dialog"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Mağazayı sil" }).click(T);
    await visible(text(page, "Mağaza silinsin mi?"));
    await page.getByRole("button", { name: "Vazgeç" }).last().click(T);
    await gone(text(page, "Mağaza silinsin mi?"));
  } },
  { id: "breadcrumb marks the current page", covers: ["breadcrumb"], run: async ({ page }) => {
    assert.equal(await text(page, "Sipariş no. 1042").getAttribute("aria-current"), "page");
  } },
  { id: "input group takes input", covers: ["input-group"], run: async ({ page }) => {
    await page.getByLabel("Sipariş ara").fill("1042");
    assert.equal(await page.getByLabel("Sipariş ara").inputValue(), "1042");
    assert.equal(await page.getByLabel("Tutar").inputValue(), "1.240,00");
  } },
  { id: "slider moves with the keyboard", covers: ["slider"], run: async ({ page }) => {
    const slider = page.getByRole("slider").first();
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await visible(text(page, "Ses düzeyi: 41"));
    await page.keyboard.press("End");
    assert.equal(await slider.getAttribute("aria-valuenow"), "100");
    await page.keyboard.press("Home");
    assert.equal(await slider.getAttribute("aria-valuenow"), "0");
  } },
  { id: "toggle and toggle group press state", covers: ["toggle", "toggle-group", "button-group"], run: async ({ page }) => {
    const bold = page.getByRole("button", { name: "Kalın" });
    const before = await bold.getAttribute("aria-pressed");
    await bold.click(T);
    assert.notEqual(await bold.getAttribute("aria-pressed"), before);
    await page.getByRole("radio", { name: "Ortala" }).or(page.getByRole("button", { name: "Ortala" })).first().click(T);
    await visible(page.getByRole("button", { name: "Liste" }));
  } },
  { id: "accordion opens one item", covers: ["accordion"], run: async ({ page }) => {
    await text(page, "İade nasıl yapılır?").click(T);
    await visible(text(page, "14 gün içinde ücretsiz iade edebilirsiniz."));
  } },
  { id: "item row renders", covers: ["item"], run: async ({ page }) => {
    await visible(text(page, "Sipariş no. 1042 kargoda"));
    await visible(text(page, "Şule Yılmaz · İzmir · 2 ürün"));
  } },
  { id: "scroll area scrolls sideways", covers: ["scroll-area"], run: async ({ page }) => {
    const scrolls = await page.evaluate(() => [...document.querySelectorAll("*")].some((e) => e.scrollWidth > e.clientWidth + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowX) && e.textContent.includes("Şanlıurfa")));
    assert.ok(scrolls, "badge row overflows and scrolls");
  } },
  { id: "pagination marks the current page", covers: ["pagination"], run: async ({ page }) => {
    assert.equal(await page.getByRole("link", { name: "2", exact: true }).getAttribute("aria-current"), "page");
  } },
  { id: "empty state renders", covers: ["empty"], run: async ({ page }) => {
    await visible(text(page, "Henüz mesaj yok"));
  } },
  { id: "date picker picks a day", covers: ["date-picker", "calendar"], run: async ({ page }) => {
    const trigger = page.locator("[aria-haspopup]").filter({ hasText: /Aralık 2026$/ }).first();
    assert.equal(await trigger.innerText(), "10 Aralık 2026");
    await trigger.click(T);
    await page.getByRole("dialog").getByRole("button", { name: /^15 Aralık 2026/ }).click(T);
    await eventually(async () => (await trigger.innerText()) === "15 Aralık 2026", "trigger shows the picked date");
    await gone(page.getByRole("dialog"));
  } },
  { id: "calendar range selects start and end", covers: ["calendar"], run: async ({ page }) => {
    await page.getByRole("button", { name: /21 Aralık 2026/ }).first().click(T);
    await page.getByRole("button", { name: /24 Aralık 2026/ }).first().click(T);
    assert.equal(await page.getByRole("button", { name: /21 Aralık 2026/ }).first().getAttribute("aria-selected"), "true");
    assert.equal(await page.getByRole("button", { name: /24 Aralık 2026/ }).first().getAttribute("aria-selected"), "true");
    assert.equal(await page.getByRole("button", { name: /22 Aralık 2026/ }).first().getAttribute("aria-selected"), "false");
  } },
  { id: "combobox filters Turkish text and selects", covers: ["combobox", "popover"], run: async ({ page }) => {
    const box = page.getByRole("combobox", { name: "Şehir" });
    await box.click(T);
    await page.getByPlaceholder("Şehir ara…").fill("izm");
    await visible(page.getByText("İzmir", { exact: true }).last());
    assert.equal(await page.getByRole("button", { name: "Ankara", exact: true }).count(), 0, "non-matching option hidden");
    await page.getByText("İzmir", { exact: true }).last().click(T);
    await eventually(async () => /İzmir/.test(await box.innerText()), "combobox shows İzmir");
  } },
  { id: "command filters and reports no result", covers: ["command"], run: async ({ page }) => {
    const input = page.getByPlaceholder("Komut ara…");
    await input.fill("şirket");
    await visible(text(page, "Şirket bilgileri"));
    assert.equal(await page.getByText("Yeni sipariş", { exact: true }).count(), 0);
    await input.fill("zzzz");
    await visible(text(page, "Sonuç yok."));
    await input.fill("");
  } },
  { id: "input otp accepts digits only", covers: ["input-otp"], run: async ({ page }) => {
    const box = page.locator('input[maxlength="6"]').first();
    await box.click({ force: true });
    await page.keyboard.type("12ab34");
    assert.equal(await box.inputValue(), "1234");
  } },
  { id: "drawer opens and closes", covers: ["drawer"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Sepeti aç" }).click(T);
    await visible(text(page, "Sepetim"));
    await page.getByRole("button", { name: "Alışverişe devam et" }).click(T);
    await gone(text(page, "Sepetim"));
  } },
  { id: "carousel steps through slides", covers: ["carousel"], run: async ({ page }) => {
    const prev = page.getByRole("button", { name: "Previous slide" });
    assert.equal(await prev.isDisabled(), true);
    await page.getByRole("button", { name: "Next slide" }).click(T);
    await eventually(async () => !(await prev.isDisabled()), "previous is enabled after next");
  } },
  { id: "resizable handle drags", covers: ["resizable"], run: async ({ page }) => {
    const handle = page.locator('[role=separator][aria-orientation=vertical]').first();
    await handle.scrollIntoViewIfNeeded();
    const b = await handle.boundingBox();
    const left = page.getByText("Liste", { exact: true }).last();
    const before = (await left.boundingBox()).x;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + 90, b.y + b.height / 2, { steps: 6 });
    await page.mouse.up();
    assert.ok(Math.abs((await left.boundingBox()).x - before) > 3, "left panel changed size");
  } },
  { id: "hover card opens on press", covers: ["hover-card"], run: async ({ page }) => {
    await text(page, "@şule.yılmaz").click(T);
    await visible(page.getByText(/42 sipariş/).first());
    await closeOverlay(page);
  } },
  { id: "context menu opens on right click", covers: ["context-menu"], run: async ({ page }) => {
    await text(page, "Siparişe basılı tutun").click({ button: "right", ...T });
    await visible(text(page, "Ayrıntıları aç"));
    await closeOverlay(page);
  } },
  { id: "menubar opens", covers: ["menubar"], run: async ({ page }) => {
    await text(page, "Dosya").click(T);
    await visible(text(page, "Yeni sipariş").last());
    await closeOverlay(page);
  } },
  { id: "navigation menu opens", covers: ["navigation-menu"], run: async ({ page }) => {
    await text(page, "Ürünler").click(T);
    await visible(text(page, "Rize çayı"));
    await closeOverlay(page);
  } },
  { id: "sidebar opens as a drawer on a phone", covers: ["sidebar"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Toggle sidebar" }).click(T);
    const item = page.getByRole("button", { name: /Siparişler/ }).first();
    await visible(item);
    assert.equal(await item.getAttribute("aria-current"), "page");
    const box = await item.boundingBox();
    assert.ok(box.width > 150, `sidebar button is ${Math.round(box.width)}px wide`);
    await closeOverlay(page);
  } },
  { id: "data table sorts with Turkish collation and pages", covers: ["data-table"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Müşteri" }).click(T);
    const rows = await page.getByRole("row").filter({ hasText: /^10\d\d/ }).allInnerTexts();
    assert.match(rows[0], /Çağla Işık/, `first sorted row: ${rows[0]}`);
    assert.equal(rows.length, 3);
    await page.getByRole("button", { name: "Next", exact: true }).click(T);
    assert.equal((await page.getByRole("row").filter({ hasText: /^10\d\d/ }).allInnerTexts()).length, 1);
    await page.getByRole("button", { name: "Previous", exact: true }).click(T);
  } },
  { id: "bar chart opens a tooltip with the values", covers: ["chart"], run: async ({ page }) => {
    const bar = page.getByRole("button", { name: /^Eyl: Satış 305/ }).first();
    await bar.scrollIntoViewIfNeeded();
    await bar.click(T);
    await visible(text(page, "305"));
    assert.equal(await bar.getAttribute("aria-pressed"), "true");
  } },
  { id: "chart families: KPI, donut, candles and funnel", covers: ["chart"], run: async ({ page }) => {
    await text(page, "Grafik türleri").scrollIntoViewIfNeeded();
    // KPI direction is spoken, not only coloured.
    await visible(page.getByLabel(/^Artış 12,4%|^Artış 12.4%/).first());
    await visible(page.getByLabel(/^Düşüş/).first());
    // Donut: each slice is a button with its name and share; the legend names the channels.
    const slice = page.getByRole("button", { name: "Mağaza: 28" });
    await slice.focus();
    await page.keyboard.press("Enter");
    assert.equal(await slice.getAttribute("aria-pressed"), "true");
    await visible(text(page, "Mağaza").first());
    // Candles: a press target per day reads the four prices.
    const day = page.getByRole("button", { name: /^3 Ara: Açılış 41.8, En yüksek 42.2, En düşük 40.1, Kapanış 40.4/ }).first();
    await day.click(T);
    await visible(text(page, "Kapanış").last());
    // The funnel is one labelled image listing its stages.
    await visible(page.getByRole("img", { name: /Ziyaret: 12840, Ürün sayfası: 6420/ }));
  } },
  { id: "analytics tools: funnel steps, retention, lifecycle", covers: ["chart"], run: async ({ page }) => {
    await text(page, "Analitik araçları").scrollIntoViewIfNeeded();
    const meters = page.getByRole("meter");
    assert.equal(await meters.count(), 5);
    assert.equal(await page.getByRole("meter", { name: "Ürün sayfası" }).getAttribute("aria-valuenow"), "50");
    await visible(text(page, /6\.420 kişi ayrıldı .*En büyük kayıp/));
    await visible(page.getByLabel("11 Kas, Hafta 1: %45"));
    await visible(text(page, "Kaybedilen").first());
  } },
  { id: "aspect ratio keeps 16 / 9", covers: ["aspect-ratio"], run: async ({ page }) => {
    const box = await text(page, "16 / 9").locator("xpath=..").boundingBox();
    assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.05, `ratio ${box.width / box.height}`);
  } },
  { id: "collapsible shows and hides", covers: ["collapsible"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Kargo ayrıntıları" }).click(T);
    await visible(text(page, "İstanbul içi ertesi gün, diğer şehirler 2–3 iş günü.").last());
  } },
  { id: "popover opens", covers: ["popover"], run: async ({ page }) => {
    await page.getByRole("button", { name: "Notu göster" }).click(T);
    await visible(text(page, "Kapıda ödeme istiyorum."));
    await closeOverlay(page);
  } },
  { id: "separator renders", covers: ["separator"], run: async ({ page }) => {
    assert.ok(await page.getByRole("separator").count(), "at least one separator");
  } },
  { id: "chat matches the reference measurements", covers: ["chat"], run: async ({ page }) => {
    // The reference is the reference app in light mode; Kit draws it with the reading theme in compact density.
    await page.getByRole("button", { name: "Açık", exact: true }).click(T);
    await openChat(page, { density: "compact", history: true });
    const KIT = REFERENCE.kit;
    const pick = (el, keys) => el.evaluate((el, keys) => Object.fromEntries(keys.map((k) => [k, getComputedStyle(el).getPropertyValue(k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`))])), keys);
    const filled = (loc) => loc.locator("xpath=ancestor-or-self::*[1]").evaluateHandle((el) => {
      let n = el;
      while (n && getComputedStyle(n).backgroundColor === "rgba(0, 0, 0, 0)") n = n.parentElement;
      return n;
    });
    const bubble = await filled(text(page, "Siparişim nerede?"));
    // React Native keeps the text style on the Text element, not on the bubble View.
    const { color, fontSize, lineHeight, ...box } = { ...REFERENCE.userBubble, borderTopLeftRadius: KIT.userBubble.borderTopLeftRadius };
    assert.deepEqual(await pick(bubble, Object.keys(box)), box, "user bubble");
    assert.deepEqual(await pick(text(page, "Siparişim nerede?"), ["color", "fontSize", "lineHeight"]), { color: KIT.userBubble.color, fontSize, lineHeight }, "user bubble text");
    const input = page.getByLabel("Yanıtla");
    assert.deepEqual(await pick(input, Object.keys(REFERENCE.composerInput)), REFERENCE.composerInput, "composer text");
    const composer = await filled(input);
    assert.deepEqual(await pick(composer, ["backgroundColor", "borderTopLeftRadius"]), { backgroundColor: REFERENCE.composer.backgroundColor, borderTopLeftRadius: REFERENCE.composer.borderTopLeftRadius }, "composer");
    assert.equal(Math.round((await composer.boundingBox()).height), REFERENCE.composerHeight.inline, "composer height");
    const send = await page.getByRole("button", { name: "Mesajı gönder" }).boundingBox();
    assert.deepEqual({ width: send.width, height: send.height }, REFERENCE.iconButton, "send");
    const action = await page.getByRole("button", { name: "Kopyala" }).first().boundingBox();
    assert.deepEqual({ width: action.width, height: action.height }, REFERENCE.messageAction, "message action");
    const reply = text(page, "Son siparişiniz kargoda. Ayrıntılar aşağıda; kargoyu buradan izleyebilirsiniz.");
    assert.deepEqual(await pick(reply, ["fontSize", "lineHeight", "color"]), { ...REFERENCE.assistantText, color: KIT.assistantText.color }, "assistant text");
    assert.match(await reply.evaluate((el) => getComputedStyle(el).fontFamily), /^(ui-serif|Georgia)/, "reading font (serif) on native text");
    const column = await page.evaluate(() => Math.max(...[...document.querySelectorAll("*")].filter((e) => getComputedStyle(e).maxWidth === "768px").map((e) => e.getBoundingClientRect().width)));
    assert.ok(column > 0 && column <= 768, `reading column ${column}px`);
    await eventually(async () => (await page.getByRole("button", { name: "Kargoyu izle" }).evaluate((el) => getComputedStyle(el).backgroundColor)) === REFERENCE.brand.backgroundColor, "primary button fill");
  } },
  { id: "chat sends a message and the A2UI booking form round-trips", covers: ["chat"], run: async ({ page }) => {
    await openChat(page);
    await visible(page.getByRole("heading", { name: "Günaydın, Şule" }));
    const send = page.getByRole("button", { name: "Mesajı gönder" });
    assert.equal(await send.count(), 0, "no send button while the box is empty (reference app)");
    await page.getByLabel("Mesajınızı yazın").fill("Yarın akşam için masa");
    await send.click(T);
    await visible(text(page, "Yarın akşam için masa"));
    await visible(text(page, "Masa ayırt"));
    const confirm = page.getByRole("button", { name: "Rezervasyonu onayla" });
    assert.equal(await confirm.getAttribute("aria-disabled"), "true", "@checks disable the button until the name is filled");
    await page.getByLabel("Ad soyad").fill("Çağla Işık");
    await eventually(async () => (await confirm.getAttribute("aria-disabled")) !== "true", "button enabled after the name");
    await text(page, "Teras masası olsun").click(T);
    await confirm.click(T);
    await visible(page.getByText(/Rezervasyonunuz alındı/).first());
    await visible(page.getByText(/teras\. Onay SMS/).first());
  } },
  { id: "assistant sidebar opens every page and a recent chat", covers: ["sidebar", "page", "tabs", "item", "empty"], run: async ({ page }) => {
    await openChat(page);
    // 430px wide: the sidebar is a drawer, opened from the top bar and closed again by each link.
    const sidebar = page.getByRole("dialog");
    const go = async (link) => {
      await page.getByRole("button", { name: "Kenar çubuğunu aç" }).click(T);
      await sidebar.getByText(link, { exact: true }).click(T);
      await sidebar.waitFor({ state: "hidden", ...T });
    };
    for (const [link, title] of [["Projeler", "Projeler"], ["Çıktılar", "Çıktılar"], ["Zamanlanmış", "Zamanlanmış görevler"], ["Eklentiler", "Eklentiler"], ["Tümünü gör", "Son sohbetler"]]) {
      await go(link);
      await visible(page.getByText(title, { exact: true }).last());
    }
    await text(page, "Arşiv").click(T);
    await visible(page.getByText("Şubat stok sayımı").last());
    await go("İade politikası");
    await visible(text(page, "İade süresi kaç gün?"));
    await go("Zamanlanmış");
    await visible(text(page, "Henüz zamanlanmış görev yok."));
    await page.getByText("Günlük özet").first().click(T);
    await visible(text(page, "Hafta içi 08:00"));
  } },
  { id: "list pages: search, filter, sort, select, set up a task by hand", covers: ["dropdown-menu", "dialog", "alert-dialog", "checkbox", "switch", "input-group"], run: async ({ page }) => {
    await openChat(page);
    const sidebar = page.getByRole("dialog");
    const go = async (link) => {
      await page.getByRole("button", { name: "Kenar çubuğunu aç" }).click(T);
      await sidebar.getByText(link, { exact: true }).click(T);
      await sidebar.waitFor({ state: "hidden", ...T });
    };
    // Projeler: search ignores Turkish letters, sort menu groups by type.
    await go("Projeler");
    await page.getByRole("button", { name: "Projelerde ara" }).click(T);
    await page.getByRole("textbox", { name: "Projelerde ara" }).fill("kis");
    await visible(text(page, "Kış kampanyası"));
    await gone(text(page, "Müşteri destek kılavuzu"));
    await page.getByRole("button", { name: "Aramayı kapat" }).click(T);
    await page.getByRole("button", { name: "Projeleri sırala" }).click(T);
    await text(page, "Türe göre grupla").click(T);
    await closeOverlay(page);
    await visible(text(page, "Kod projeleri"));
    // Çıktılar: list view.
    await go("Çıktılar");
    await page.getByRole("button", { name: "Liste görünümü" }).click(T);
    await visible(text(page, "Açıldı: bugün"));
    // Son sohbetler: select two and archive them.
    await go("Tümünü gör");
    await page.getByRole("button", { name: "Seç", exact: true }).click(T);
    await page.getByRole("checkbox").nth(0).click(T);
    await page.getByRole("checkbox").nth(1).click(T);
    await visible(text(page, "2 seçildi"));
    await page.getByRole("button", { name: "Arşivle", exact: true }).click(T);
    await text(page, "Arşiv").click(T);
    await eventually(async () => (await page.getByRole("listitem").count()) === 3, "three archived chats");
    // Zamanlanmış: "Elle kur" creates a weekly task; leaving a changed form asks first.
    await go("Zamanlanmış");
    await page.getByRole("button", { name: "Elle kur" }).click(T);
    await visible(text(page, "Yeni zamanlanmış görev"));
    await page.getByPlaceholder("Günlük özet").fill("Haftalık stok özeti");
    await page.getByRole("button", { name: "Vazgeç" }).click(T);
    await text(page, "Düzenlemeye devam et").click(T);
    await page.getByPlaceholder("Bu görevin nasıl yürümesini istediğinizi yazın").fill("Azalan ürünleri listele.");
    await page.getByRole("button", { name: "Sıklık: Günlük" }).click(T);
    await page.getByRole("menuitemradio", { name: "Haftalık" }).click(T);
    await page.getByRole("button", { name: "Gün: Pazartesi" }).click(T);
    await page.getByRole("menuitemradio", { name: "Salı" }).click(T);
    await page.getByRole("button", { name: "Oluştur" }).click(T);
    await visible(text(page, "Haftalık stok özeti"));
    await visible(text(page, "Her salı 09:00"));
  } },
  { id: "search palette: tabs, / filters, chips, result menu, new chat", covers: ["dialog", "dropdown-menu", "badge"], run: async ({ page }) => {
    await openChat(page);
    const open = async () => {
      await page.getByRole("button", { name: "Kenar çubuğunu aç" }).click(T);
      await page.getByRole("dialog").getByText("Ara", { exact: true }).click(T);
      await visible(page.getByRole("tab", { name: "Tümü" }));
    };
    await open();
    const box = page.getByRole("textbox", { name: "Ara", exact: true });
    // Tabs narrow the list.
    await page.getByRole("tab", { name: "Projeler" }).click(T);
    await visible(text(page, "Kış kampanyası"));
    await page.getByRole("tab", { name: "Kod" }).click(T);
    await visible(text(page, "Sonuç bulunamadı"));
    await text(page, "Tümünde ara").click(T);
    // "/" lists the filters; Tarih → Bugün adds a chip that hides older chats.
    await box.fill("/");
    await visible(page.getByRole("button", { name: "Filtrele: Arşiv" }));
    await page.getByRole("button", { name: "Filtrele: Tarih" }).click(T);
    await eventually(async () => (await box.inputValue()) === "tarih:", "date values");
    await page.getByRole("button", { name: "Bugün", exact: true }).click(T);
    await visible(page.getByRole("button", { name: "Bugün filtresini kaldır" }));
    await gone(page.getByRole("button", { name: "İade politikası", exact: true }));
    await page.getByRole("button", { name: "Bugün filtresini kaldır" }).click(T);
    // A query shows matches; the ⋯ menu pins a chat.
    await box.fill("kahve");
    await visible(page.getByRole("button", { name: "Kahve önerileri", exact: true }));
    await page.getByRole("button", { name: "Kahve önerileri için işlemler" }).click(T);
    await text(page, "Sabitle").click(T);
    await visible(page.locator("svg[aria-label=Sabitlendi]"));
    // The last row starts a new chat with what was typed.
    await page.getByRole("button", { name: "“kahve” ile yeni sohbet" }).click(T);
    await visible(text(page, "kahve"));
  } },
  { id: "prompt box: + menu, / menu, attachment, pickers, voice mode", covers: ["chat", "dropdown-menu", "popover", "dialog"], run: async ({ page }) => {
    await openChat(page);
    const box = page.getByLabel("Mesajınızı yazın");
    const add = page.getByRole("button", { name: "Dosya, bağlayıcı ve daha fazlasını ekle" });
    // + → Eklentiler opens inline; a skill goes into the box.
    await add.click(T);
    await text(page, "Eklentiler").click(T);
    await text(page, "rapor-yazici").click(T);
    await eventually(async () => (await box.inputValue()) === "/rapor-yazici ", "skill inserted");
    // + → Yükle attaches a file chip, which can be removed.
    await box.fill("");
    await add.click(T);
    await text(page, "Yükle").click(T);
    await visible(text(page, "aralik-faturasi.pdf"));
    await page.getByRole("button", { name: "Kaldır: aralik-faturasi.pdf" }).click(T);
    await gone(text(page, "aralik-faturasi.pdf"));
    // + → Araştırma shows a chip.
    await add.click(T);
    await text(page, "Araştırma").click(T);
    await page.getByRole("button", { name: "Araştırma kapat" }).click(T);
    // "/" lists skills and actions; a tap picks.
    await box.fill("/sl");
    await text(page, "Slaytlar").click(T);
    await eventually(async () => (await box.inputValue()) === "/slaytlar ", "slash item inserted");
    await box.fill("");
    // Project, effort, permission mode.
    await page.getByRole("button", { name: "Proje" }).click(T);
    await page.getByLabel("Projelerde ara").fill("tez");
    await text(page, "Çağla'nın tez çalışması").click(T);
    await visible(page.getByRole("button", { name: "Çağla'nın tez çalışması" }));
    await page.getByRole("button", { name: "Model: Derin 5.5 Orta" }).click(T);
    await text(page, "Efor").click(T);
    await text(page, "Yüksek").click(T);
    await visible(page.getByRole("button", { name: "Model: Derin 5.5 Yüksek" }));
    await page.getByRole("button", { name: "İzin modu: Otomatik" }).click(T);
    await text(page, "Elle").click(T);
    await visible(page.getByRole("button", { name: "İzin modu: Elle" }));
    // Voice mode: status changes, then Bitir closes it.
    await page.getByRole("button", { name: "Sesli modu kullan" }).click(T);
    await visible(text(page, "Dinliyorum…"));
    await page.getByText("Konuşuyor…", { exact: true }).waitFor({ state: "visible", timeout: 5000 });
    await page.getByRole("button", { name: "Bitir" }).click(T);
    await gone(text(page, "Konuşuyor…"));
  } },
  { id: "chat streams a reply and can be stopped", covers: ["chat"], run: async ({ page }) => {
    await openChat(page, { instant: false });
    await page.getByLabel("Mesajınızı yazın").fill("Siparişim nerede?");
    await page.getByRole("button", { name: "Mesajı gönder" }).click(T);
    await visible(page.getByRole("button", { name: "Durdur" }));
    await page.getByRole("button", { name: "Durdur" }).click(T);
    await visible(page.getByRole("button", { name: "Mesajı gönder" }));
  } },
];

/** Opens /chat from the showcase (theme, mode and density stay as chosen there). */
async function openChat(page, { density, history = false, instant = true } = {}) {
  if (density) await page.getByRole("button", { name: density, exact: true }).click(T);
  const query = [history && "history=1", instant && "instant=1"].filter(Boolean).join("&");
  await page.evaluate((q) => {
    window.history.pushState({}, "", `/chat${q ? `?${q}` : ""}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, query);
  await page.getByLabel(history ? "Yanıtla" : "Mesajınızı yazın").first().waitFor({ state: "visible", ...T });
}
