// Synthetic content for the assistant app example (sidebar, list pages). Turkish, exercises ç ğ ı İ ö ş ü.

/** Pages of the assistant app. "chat" is an open conversation; the rest are sidebar destinations. */
export type AssistantPage = "new" | "chat" | "projects" | "artifacts" | "scheduled" | "recents" | "plugins" | "explore";

export const PAGE_TITLES: Record<Exclude<AssistantPage, "new" | "chat">, string> = {
  projects: "Projeler",
  artifacts: "Çıktılar",
  scheduled: "Zamanlanmış görevler",
  recents: "Son sohbetler",
  plugins: "Eklentiler",
  explore: "Keşfet",
};

export interface Project {
  id: string;
  name: string;
  description: string;
  updated: string;
  /** Days since the last update and since it was created, for sorting. */
  days: number;
  createdDays: number;
  kind: "chat" | "code";
}

export const PROJECTS: Project[] = [
  { id: "p1", name: "Kış kampanyası", description: "İçerik takvimi, görseller ve e-posta metinleri", updated: "2 gün önce", days: 2, createdDays: 40, kind: "chat" },
  { id: "p2", name: "Müşteri destek kılavuzu", description: "İade, kargo ve fatura soruları için yanıtlar", updated: "1 hafta önce", days: 7, createdDays: 90, kind: "chat" },
  { id: "p3", name: "Çağla'nın tez çalışması", description: "Kaynakça ve bölüm taslakları", updated: "3 hafta önce", days: 21, createdDays: 25, kind: "code" },
];

export interface ArtifactKind {
  id: string;
  label: string;
  beta?: boolean;
}

export const ARTIFACT_KINDS: ArtifactKind[] = [
  { id: "doc", label: "Belge" },
  { id: "slides", label: "Sunum" },
  { id: "sheet", label: "Tablo", beta: true },
  { id: "design", label: "Tasarım" },
  { id: "data", label: "Veri" },
  { id: "board", label: "Beyaz tahta", beta: true },
];

export interface Artifact {
  id: string;
  title: string;
  date: string;
  kind: string;
  /** First lines of the document, drawn as the thumbnail. */
  preview: string[];
  /** Days since it was last opened and last edited, for the filters and sorting. */
  openedDays: number;
  editedDays: number;
  /** Made by someone else and shared with you. */
  byOthers?: boolean;
  /** Shared with other people. */
  shared?: boolean;
  pinned?: boolean;
}

export const ARTIFACTS: Artifact[] = [
  { id: "a1", title: "Kahve menüsü: kış seçkisi", date: "7 Ara", kind: "doc", preview: ["Kış seçkisi", "Türk kahvesi · Salep · Sıcak çikolata", "Fiyatlar 1 Aralık'tan geçerlidir."], openedDays: 0, editedDays: 5, pinned: true },
  { id: "a2", title: "Sipariş raporu, Kasım", date: "2 Ara", kind: "data", preview: ["Kasım özeti", "1.248 sipariş · ₺312.450", "İade oranı %2,4"], openedDays: 1, editedDays: 10, shared: true },
  { id: "a3", title: "Mağaza açılış sunumu", date: "28 Kas", kind: "slides", preview: ["İzmir şubesi", "Açılış: 15 Ocak", "Ekip, bütçe ve takvim"], openedDays: 14, editedDays: 14, byOthers: true, shared: true },
];

export interface TaskTemplate {
  id: string;
  title: string;
  description: string;
  schedule: string;
  icon: "sun" | "inbox" | "calendar" | "list" | "lightbulb" | "binoculars";
}

export const TASK_TEMPLATES: TaskTemplate[] = [
  { id: "t1", title: "Günlük özet", description: "Takvim, e-posta ve mesajlarda bugün ilgilenmen gerekenler.", schedule: "Hafta içi 08:00", icon: "sun" },
  { id: "t2", title: "Gelen kutusu düzeni", description: "Gelen kutunu sınıflandırır, acil olanlara yanıt taslağı hazırlar.", schedule: "Hafta içi 08:00", icon: "inbox" },
  { id: "t3", title: "Toplantı hazırlığı", description: "Her toplantıdan önce katılımcılar, bağlam ve gündem için kısa not.", schedule: "Hafta içi 08:00", icon: "calendar" },
  { id: "t4", title: "Haftalık değerlendirme", description: "Bu hafta olanların cuma günü özeti.", schedule: "Her cuma 16:00", icon: "list" },
  { id: "t5", title: "İçerik fikirleri", description: "Sektördeki son haberlerden her hafta birkaç gönderi fikri.", schedule: "Her pazartesi 09:00", icon: "lightbulb" },
  { id: "t6", title: "Konu takibi", description: "Bir konu, rakip veya anahtar kelime için haber ve anmaları izler.", schedule: "Her gün 09:00", icon: "binoculars" },
];

export interface Recent {
  title: string;
  when: string;
  /** Age in days, for the search date filter. */
  days: number;
  /** Index into CONVERSATIONS in chat-demo. */
  conversation: number;
  archived?: boolean;
  shared?: boolean;
}

export const RECENTS: Recent[] = [
  { title: "Sipariş 1042 kargo durumu", when: "Şimdi", days: 0, conversation: 0 },
  { title: "Cumartesi masa rezervasyonu", when: "2 saat önce", days: 0, conversation: 1 },
  { title: "İade politikası", when: "Dün", days: 1, conversation: 2, shared: true },
  { title: "Kahve önerileri", when: "3 gün önce", days: 3, conversation: 3 },
  { title: "Fatura adresi değişikliği", when: "22 Kas", days: 20, conversation: 4 },
  { title: "Şubat stok sayımı", when: "12 Kas", days: 30, conversation: 4, archived: true },
];

export interface Plugin {
  id: string;
  name: string;
  description: string;
  kind: "Bağlayıcı" | "Beceri";
  by: string;
  icon: "calendar" | "mail" | "folder" | "table" | "note" | "palette" | "chat" | "chart" | "database" | "code";
  installed?: boolean;
}

export const PLUGINS: Plugin[] = [
  { id: "calendar", name: "Takvim", description: "Etkinlikleri oku, toplantı ayarla ve uygun saatleri bul", kind: "Bağlayıcı", by: "Kit", icon: "calendar", installed: true },
  { id: "mail", name: "Posta", description: "E-postaları ara, özetle ve yanıt taslağı hazırla", kind: "Bağlayıcı", by: "Kit", icon: "mail" },
  { id: "drive", name: "Dosyalar", description: "Paylaşılan klasörlerde ara, dosya oku ve yükle", kind: "Bağlayıcı", by: "Kit", icon: "folder", installed: true },
  { id: "sheets", name: "Tablolar", description: "Tabloları oku, çözümle ve güncelle", kind: "Bağlayıcı", by: "Kit", icon: "table" },
  { id: "notes", name: "Notlar", description: "Not defterinde ara, sayfa oluştur ve düzenle", kind: "Bağlayıcı", by: "Örnek Yazılım", icon: "note" },
  { id: "design", name: "Tasarım", description: "Tasarım dosyalarından bileşen ve renk bilgisi çıkar", kind: "Bağlayıcı", by: "Örnek Yazılım", icon: "palette" },
  { id: "chat", name: "Ekip sohbeti", description: "Kanallara mesaj gönder ve konuşmaları özetle", kind: "Bağlayıcı", by: "Kit", icon: "chat" },
  { id: "reports", name: "Raporlar", description: "Satış ve stok verisinden haftalık rapor üret", kind: "Beceri", by: "Kit", icon: "chart" },
  { id: "db", name: "Veritabanı", description: "Tabloları sorgula, şema ve kayıtları incele", kind: "Bağlayıcı", by: "Örnek Yazılım", icon: "database" },
  { id: "review", name: "Kod incelemesi", description: "Değişiklikleri hatalar ve stil kuralları için incele", kind: "Beceri", by: "Kit", icon: "code" },
];

/** Keşfet: things other people made, grouped into collections. */
export type ExploreCategory = "team" | "creative" | "personal";
export type ExploreTone = "brand" | "info" | "positive" | "warning" | "negative" | "neutral";

export interface ExploreItem {
  id: string;
  title: string;
  description: string;
  author: string;
  category: ExploreCategory;
  icon: "calendar" | "chart" | "palette" | "map" | "music" | "book" | "camera" | "gamepad" | "leaf" | "globe" | "sparkles" | "wallet";
  /** Fill of the preview tile (a `*-subtle` role). */
  tone: ExploreTone;
}

export const EXPLORE_CATEGORIES: { id: ExploreCategory; title: string; description: string }[] = [
  { id: "team", title: "Ekip araçları", description: "İşi planlayın, başarıları birlikte kutlayın." },
  { id: "creative", title: "Yaratıcı araçlar", description: "Fotoğraf, renk ve yazıyla oynayın." },
  { id: "personal", title: "Kişisel araçlar", description: "Günlük işler için pratik yardımcılar." },
];

export const EXPLORE_ITEMS: ExploreItem[] = [
  { id: "kartpostal", title: "İmzalı tebrik kartı", description: "Ekipçe imzalanan, açılınca canlanan bir doğum günü kartı.", author: "@şule", category: "team", icon: "sparkles", tone: "brand" },
  { id: "vardiya", title: "Vardiya çizelgesi", description: "Haftalık vardiyaları sürükleyip bırakarak dağıtın.", author: "@çağrı", category: "team", icon: "calendar", tone: "info" },
  { id: "hedef", title: "Çeyrek hedefleri", description: "Ekip hedeflerini ve ilerlemeyi tek panoda izleyin.", author: "@ilkay", category: "team", icon: "chart", tone: "positive" },
  { id: "palet", title: "Renk paleti üreticisi", description: "Bir fotoğraftan erişilebilir bir renk paleti çıkarın.", author: "@gökçe", category: "creative", icon: "palette", tone: "warning" },
  { id: "kolaj", title: "Fotoğraf kolajı", description: "Fotoğrafları ızgaraya dizin, kenar ve boşlukları ayarlayın.", author: "@özge", category: "creative", icon: "camera", tone: "negative" },
  { id: "şiir", title: "Şiir defteri", description: "Ölçü ve uyak sayan, sesli okuyan bir yazı defteri.", author: "@ilkay", category: "creative", icon: "book", tone: "neutral" },
  { id: "bütçe", title: "Aylık bütçe", description: "Harcamaları kategoriye ayırın, ay sonunu tahmin edin.", author: "@çağrı", category: "personal", icon: "wallet", tone: "positive" },
  { id: "bitki", title: "Bitki sulama takvimi", description: "Hangi saksının ne zaman su istediğini hatırlatır.", author: "@şule", category: "personal", icon: "leaf", tone: "info" },
  { id: "rota", title: "Gezi rotası", description: "Duraklarınızı haritada sıralayın, yürüme süresini görün.", author: "@gökçe", category: "personal", icon: "map", tone: "brand" },
  { id: "kıtalar", title: "Kıtaların kayması", description: "Milyonlarca yıl içinde kıtaların nasıl ayrıldığını izleyin.", author: "@özge", category: "creative", icon: "globe", tone: "info" },
  { id: "ritim", title: "Ritim makinesi", description: "Davul kalıpları kurun, temposunu değiştirin, çalın.", author: "@ilkay", category: "creative", icon: "music", tone: "warning" },
  { id: "bulmaca", title: "Kelime bulmacası", description: "Her gün yeni bir Türkçe kelimeyi altı denemede bulun.", author: "@çağrı", category: "personal", icon: "gamepad", tone: "negative" },
];

/** Editörün seçimi: the carousel at the top. */
export const EXPLORE_PICKS = ["kartpostal", "kıtalar", "ritim"];

export const EXPLORE_COLLECTIONS: { id: string; title: string; description: string; items: string[] }[] = [
  { id: "öğren", title: "Çevremizdeki dünyayı öğrenmek", description: "Binaların, doğanın ve büyük fikirlerin içine bakın.", items: ["kıtalar", "bitki", "rota", "şiir"] },
  { id: "birlikte", title: "Ekipçe kullanılanlar", description: "Planlamak, paylaşmak ve kutlamak için.", items: ["kartpostal", "vardiya", "hedef", "bütçe"] },
  { id: "oyna", title: "Oynanacak şeyler", description: "Biraz eğlence, biraz merak.", items: ["ritim", "bulmaca", "kolaj", "palet"] },
];

/** Öne çıkan çıktı. */
export const EXPLORE_FEATURED = "hedef";

export const exploreItem = (id: string) => EXPLORE_ITEMS.find((i) => i.id === id)!;
