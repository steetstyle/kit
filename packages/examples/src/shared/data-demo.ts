export interface Order {
  id: string;
  musteri: string;
  sehir: string;
  tutar: number;
  durum: "Hazırlanıyor" | "Kargoda" | "Teslim edildi";
}

export const ORDERS: Order[] = [
  { id: "1042", musteri: "Şule Yılmaz", sehir: "İzmir", tutar: 1249.9, durum: "Kargoda" },
  { id: "1043", musteri: "Çağla Işık", sehir: "Çanakkale", tutar: 389.5, durum: "Hazırlanıyor" },
  { id: "1044", musteri: "Ömer Şahin", sehir: "Şanlıurfa", tutar: 2150, durum: "Teslim edildi" },
  { id: "1045", musteri: "Gül Uçar", sehir: "Uşak", tutar: 74.25, durum: "Kargoda" },
  { id: "1046", musteri: "İlker Doğan", sehir: "İstanbul", tutar: 910, durum: "Hazırlanıyor" },
];

export const lira = (n: number) => `${n.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺`;
export const statusTone = (d: Order["durum"]) => (d === "Teslim edildi" ? "positive" : d === "Kargoda" ? "info" : "neutral") as "positive" | "info" | "neutral";
export const PRODUCTS = ["Çay demliği", "Türk kahvesi", "Lokum kutusu", "İznik tabak"];
