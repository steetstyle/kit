/** Turkish city names for scroll and list demos (exercise ç ğ ı İ ö ş ü). */
export const SCROLL_CITIES = ["Adana", "Ankara", "Antalya", "Bursa", "Çanakkale", "Çorum", "Diyarbakır", "Edirne", "Erzurum", "Eskişehir", "Gaziantep", "Iğdır", "Isparta", "İstanbul", "İzmir", "Kars", "Muğla", "Şanlıurfa", "Şırnak", "Uşak"];

export const FAQ = [
  { value: "kargo", q: "Kargo ne kadar sürer?", a: "İstanbul içi ertesi gün, diğer şehirler 2–3 iş günü." },
  { value: "iade", q: "İade nasıl yapılır?", a: "Ürünü 14 gün içinde ücretsiz iade edebilirsiniz." },
  { value: "fatura", q: "Kurumsal fatura (yakında)", a: "—", disabled: true },
] as const;

export const FAQ_PAYMENT = [
  { value: "kart", q: "Hangi kartlar geçer?", a: "Visa, Mastercard ve Troy." },
  { value: "kapida", q: "Kapıda ödeme var mı?", a: "Evet, 15 ₺ ek ücretle." },
] as const;

export const ALERT_TONES = ["neutral", "info", "positive", "warning", "negative"] as const;
export const ALERT_TEXT: Record<(typeof ALERT_TONES)[number], [string, string]> = {
  neutral: ["Taslak kaydedildi", "Değişiklikler yalnızca sizde görünür."],
  info: ["Yeni sürüm hazır", "Güncelleme gece 02.00'de yüklenir."],
  positive: ["Ödeme alındı", "Sipariş no. 1042 hazırlanıyor."],
  warning: ["Stok azaldı", "Çay demliğinden 3 adet kaldı."],
  negative: ["Kart reddedildi", "Başka bir kartla tekrar deneyin."],
};
