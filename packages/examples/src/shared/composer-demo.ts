// Synthetic content for the prompt box tools (Turkish sample content). Plugin and device names are fictional.

/** Skills offered in the + menu and after "/" in the prompt box. */
export const COMPOSER_SKILLS = ["derin-arastirma", "rapor-yazici", "bellek-aktar", "sabah-ozeti", "beceri-olustur"];

/** "/" menu: built-in actions first, then skills. `kind` picks the icon. */
export const SLASH_ITEMS = [
  { id: "upload", label: "Yükle", kind: "upload" },
  { id: "usage", label: "Kullanım", kind: "usage" },
  { id: "doc", label: "Belge", kind: "doc" },
  { id: "slides", label: "Slaytlar", kind: "slides" },
  { id: "design", label: "Tasarım", kind: "design" },
  { id: "dashboard", label: "Pano", kind: "dashboard" },
  ...COMPOSER_SKILLS.map((s) => ({ id: s, label: s, kind: "skill" })),
] as const satisfies readonly { id: string; label: string; kind: string }[];
export type SlashItem = (typeof SLASH_ITEMS)[number];

export const DEVICES = [{ id: "ofis", name: "Ofis bilgisayarı", detail: "Otomatik seçildi · 2 sa önce" }];

export const EFFORTS = ["Düşük", "Orta", "Yüksek", "En yüksek"];
export const OLDER_MODELS = ["Derin 5", "Denge 5", "Çevik 5"];

export const PERMISSION_MODES = [
  { id: "manual", label: "Elle", description: "Kit yeni araçları kullanmadan veya yeni sitelere girmeden önce sorar." },
  { id: "auto", label: "Otomatik", description: "Kit kendi başına çalışır, güvensiz görünen bir şeyde durup sorar." },
] as const;
export type PermissionMode = (typeof PERMISSION_MODES)[number]["id"];

export const LANGUAGES = ["Otomatik", "Türkçe", "İngilizce", "Almanca"];

/** What dictation "hears" in the demo. */
export const DICTATION_SAMPLE = "Cumartesi akşamı için dört kişilik bir masa ayırtmak istiyorum.";

/** A short voice conversation the voice-mode demo plays through. */
export const VOICE_SCRIPT = [
  { from: "user", text: "Yarın İzmir'de hava nasıl olacak?" },
  { from: "assistant", text: "Yarın İzmir'de güneşli ve 18 derece bekleniyor; akşam rüzgâr biraz artacak." },
] as const;

/** A readable size for an attachment chip: "PDF · 240 KB". */
export function fileDetail(name: string, bytes: number) {
  const ext = name.includes(".") ? name.split(".").pop()!.toLocaleUpperCase("tr-TR") : "Dosya";
  const size = bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${ext} · ${size}`;
}
