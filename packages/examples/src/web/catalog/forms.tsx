import {
  Button,
  Calendar,
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Label,
  RadioGroup,
  RadioGroupItem,
  REGEXP_ONLY_DIGITS,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Textarea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@kit/ui";
import { tr } from "date-fns/locale";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, CopyIcon, ItalicIcon, SearchIcon, UnderlineIcon } from "lucide-react";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import type { WebCaseSet } from "../../shared/catalog";
import { CITIES, SELECT_CITIES, TOPPINGS } from "../../shared/form-demo";

const col = "flex max-w-sm flex-col gap-stack-form";
const row = "flex items-center gap-2";

function Choice({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className={row}>
      {children}
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
}

/** Forwards what Field gives its control (id, aria-*), as a Select placed directly in a Field gets it. */
function CitySelect({ placeholder, ...props }: React.ComponentProps<typeof Select> & { placeholder?: string }) {
  return (
    <Select {...props}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {SELECT_CITIES.map((c) => (
          <SelectItem key={c.value} value={c.value}>
            {c.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function SingleCalendar() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2026, 11, 10));
  return <Calendar mode="single" locale={tr} weekStartsOn={1} defaultMonth={day} selected={day} onSelect={setDay} labels={{ labelNav: () => "Tek gün" }} className="rounded-md border border-line" />;
}

function RangeCalendar() {
  const [range, setRange] = React.useState<DateRange | undefined>({ from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) });
  return <Calendar mode="range" locale={tr} weekStartsOn={1} defaultMonth={range?.from} selected={range} onSelect={setRange} labels={{ labelNav: () => "Aralık" }} className="rounded-md border border-line" />;
}

const otpSlots = (n: number, invalid?: boolean) => (
  <InputOTPGroup>
    {Array.from({ length: n }, (_, i) => (
      <InputOTPSlot key={i} index={i} aria-invalid={invalid || undefined} />
    ))}
  </InputOTPGroup>
);

export const label: WebCaseSet<"label"> = {
  Text: () => <Label>Ad soyad</Label>,
  Control: () => (
    <Choice id="label-terms" label="Koşulları okudum">
      <Checkbox id="label-terms" />
    </Choice>
  ),
};

export const input: WebCaseSet<"input"> = {
  Default: () => <Input className="max-w-sm" placeholder="Şule Yılmaz" aria-label="Ad soyad" />,
  Invalid: () => <Input className="max-w-sm" type="email" defaultValue="sule@" aria-invalid aria-label="E-posta" />,
  Disabled: () => <Input className="max-w-sm" disabled defaultValue="Değiştirilemez" aria-label="Pasif alan" />,
};

export const textarea: WebCaseSet<"textarea"> = {
  Default: () => <Textarea className="max-w-sm" placeholder="Kapıda ödeme istiyorum…" aria-label="Not" />,
  Disabled: () => <Textarea className="max-w-sm" disabled defaultValue="Değiştirilemez" aria-label="Pasif not" />,
};

export const field: WebCaseSet<"field"> = {
  Description: () => (
    <Field label="Ad soyad" description="Faturada görünür." className="max-w-sm">
      <Input placeholder="Şule Yılmaz" />
    </Field>
  ),
  Error: () => (
    <Field label="E-posta" error="Geçerli bir e-posta yazın." className="max-w-sm">
      <Input type="email" defaultValue="sule@" />
    </Field>
  ),
  Required: () => (
    <Field label="Teslimat şehri" required error="Bir şehir seçin." className="max-w-sm">
      <CitySelect placeholder="Şehir seçin" />
    </Field>
  ),
};

export const checkbox: WebCaseSet<"checkbox"> = {
  States: () => (
    <div className="flex flex-col gap-3">
      <Choice id="cb-on" label="Seçili">
        <Checkbox id="cb-on" defaultChecked />
      </Choice>
      <Choice id="cb-off" label="Seçili değil">
        <Checkbox id="cb-off" />
      </Choice>
    </div>
  ),
  Disabled: () => (
    <Choice id="cb-disabled" label="Pasif">
      <Checkbox id="cb-disabled" disabled />
    </Choice>
  ),
  Indeterminate: () => <Toppings />,
};

/** A parent box that is indeterminate while only some of its children are checked. */
function Toppings() {
  const [picked, setPicked] = React.useState<string[]>([TOPPINGS[0]!]);
  const all = picked.length === TOPPINGS.length ? true : picked.length ? "indeterminate" : false;
  return (
    <div className="flex flex-col gap-3">
      <Choice id="cb-all" label="Tüm süslemeler">
        <Checkbox id="cb-all" checked={all} onCheckedChange={(c) => setPicked(c === true ? TOPPINGS : [])} />
      </Choice>
      <div className="flex flex-col gap-3 pl-6">
        {TOPPINGS.map((t, i) => {
          const on = picked.includes(t);
          return (
            <Choice key={t} id={`cb-top-${i}`} label={t}>
              <Checkbox id={`cb-top-${i}`} checked={on} onCheckedChange={() => setPicked((p) => (on ? p.filter((x) => x !== t) : [...p, t]))} />
            </Choice>
          );
        })}
      </div>
    </div>
  );
}

const shipping = (orientation: "vertical" | "horizontal", disabled?: boolean) => () => (
  <RadioGroup defaultValue="standart" orientation={orientation} disabled={disabled} aria-label="Kargo" className={orientation === "horizontal" ? "flex gap-4" : undefined}>
    {[
      ["standart", "Standart"],
      ["hizli", "Hızlı"],
    ].map(([v, l]) => (
      <Choice key={v} id={`r-${orientation}-${disabled ? "d" : ""}${v}`} label={l}>
        <RadioGroupItem value={v} id={`r-${orientation}-${disabled ? "d" : ""}${v}`} />
      </Choice>
    ))}
  </RadioGroup>
);

export const radioGroup: WebCaseSet<"radio-group"> = { Vertical: shipping("vertical"), Horizontal: shipping("horizontal"), Disabled: shipping("vertical", true) };

export const switchCases: WebCaseSet<"switch"> = {
  States: () => (
    <div className="flex flex-col gap-3">
      <Choice id="sw-on" label="Bildirimler">
        <Switch id="sw-on" defaultChecked />
      </Choice>
      <Choice id="sw-off" label="Kampanyalar">
        <Switch id="sw-off" />
      </Choice>
    </div>
  ),
  Disabled: () => (
    <Choice id="sw-disabled" label="Pasif">
      <Switch id="sw-disabled" disabled />
    </Choice>
  ),
};

export const select: WebCaseSet<"select"> = {
  Default: () => (
    <Field label="Şehir" className="max-w-xs">
      <CitySelect defaultValue="izmir" />
    </Field>
  ),
  Placeholder: () => (
    <Field label="Teslimat şehri" className="max-w-xs">
      <CitySelect placeholder="Şehir seçin" />
    </Field>
  ),
  Invalid: () => (
    <Field label="Fatura şehri" error="Bir şehir seçin." className="max-w-xs">
      <CitySelect placeholder="Şehir seçin" />
    </Field>
  ),
  Disabled: () => (
    <Field label="Pasif şehir" className="max-w-xs">
      <CitySelect defaultValue="ankara" disabled />
    </Field>
  ),
};

export const slider: WebCaseSet<"slider"> = {
  Single: () => (
    <div className={col}>
      <Label id="slider-ses">Ses düzeyi</Label>
      <Slider defaultValue={[40]} aria-labelledby="slider-ses" />
    </div>
  ),
  Disabled: () => (
    <div className={col}>
      <Label id="slider-pasif">Pasif</Label>
      <Slider defaultValue={[60]} disabled aria-labelledby="slider-pasif" />
    </div>
  ),
  Range: () => (
    <div className={col}>
      <Label id="slider-fiyat">Fiyat aralığı (₺)</Label>
      <Slider defaultValue={[250, 750]} max={1000} step={50} aria-labelledby="slider-fiyat" />
    </div>
  ),
};

export const toggle: WebCaseSet<"toggle"> = {
  Variants: () => (
    <div className={row}>
      <Toggle aria-label="Kalın">
        <BoldIcon />
      </Toggle>
      <Toggle variant="outline" defaultPressed aria-label="İtalik">
        <ItalicIcon />
      </Toggle>
      <Toggle variant="outline">
        <UnderlineIcon />
        Altı çizili
      </Toggle>
    </div>
  ),
  Sizes: () => (
    <div className={row}>
      {(["sm", "md", "lg"] as const).map((s) => (
        <Toggle key={s} size={s} variant="outline" aria-label={`Kalın ${s}`}>
          <BoldIcon />
        </Toggle>
      ))}
    </div>
  ),
  Disabled: () => (
    <Toggle disabled aria-label="Pasif kalın">
      <BoldIcon />
    </Toggle>
  ),
};

export const toggleGroup: WebCaseSet<"toggle-group"> = {
  Single: () => (
    <ToggleGroup type="single" defaultValue="sol" aria-label="Hizalama">
      <ToggleGroupItem value="sol" aria-label="Sola hizala">
        <AlignLeftIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="orta" aria-label="Ortala">
        <AlignCenterIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="sag" aria-label="Sağa hizala">
        <AlignRightIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  Multiple: () => (
    <ToggleGroup type="multiple" variant="outline" defaultValue={["kalin"]} aria-label="Yazı biçimi">
      <ToggleGroupItem value="kalin" aria-label="Kalın">
        <BoldIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="italik" aria-label="İtalik">
        <ItalicIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="alti" aria-label="Altı çizili">
        <UnderlineIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  Disabled: () => (
    <ToggleGroup type="single" size="sm" disabled aria-label="Pasif grup">
      <ToggleGroupItem value="gun">Gün</ToggleGroupItem>
      <ToggleGroupItem value="hafta">Hafta</ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const inputGroup: WebCaseSet<"input-group"> = {
  Icon: () => (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput placeholder="Sipariş ara…" aria-label="Sipariş ara" />
    </InputGroup>
  ),
  Text: () => (
    <div className={col}>
      <Field label="Web adresi">
        <InputGroup>
          <InputGroupText>https://</InputGroupText>
          <InputGroupInput defaultValue="çiçekçi" />
          <InputGroupText>.com.tr</InputGroupText>
        </InputGroup>
      </Field>
      <InputGroup>
        <InputGroupText>₺</InputGroupText>
        <InputGroupInput inputMode="decimal" defaultValue="1.240,00" aria-label="Tutar" />
      </InputGroup>
    </div>
  ),
  Button: () => (
    <InputGroup className="max-w-sm">
      <InputGroupInput readOnly defaultValue="KUPON-ÇĞİ24" aria-label="Kupon kodu" />
      <InputGroupAddon>
        <Button variant="ghost" size="icon-sm" aria-label="Kopyala">
          <CopyIcon />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  ),
  Disabled: () => (
    <InputGroup className="max-w-sm">
      <InputGroupInput disabled defaultValue="Değiştirilemez" aria-label="Pasif alan" />
    </InputGroup>
  ),
};

export const inputOtp: WebCaseSet<"input-otp"> = {
  Digits: () => (
    <Field label="Doğrulama kodu" description="SMS ile gelen 6 haneli kod.">
      <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS}>
        {otpSlots(3)}
        <InputOTPSeparator />
        <InputOTPGroup>
          {[3, 4, 5].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </Field>
  ),
  Invalid: () => (
    <Field label="Hatalı kod" error="Kod yanlış.">
      <InputOTP maxLength={4} defaultValue="1234" aria-invalid>
        {otpSlots(4, true)}
      </InputOTP>
    </Field>
  ),
  Disabled: () => (
    <InputOTP maxLength={4} disabled aria-label="Pasif kod">
      {otpSlots(4)}
    </InputOTP>
  ),
};

export const combobox: WebCaseSet<"combobox"> = {
  Default: () => (
    <Field label="Şehir" description="Yazarak arayın." className="w-72">
      <Combobox options={CITIES} placeholder="Şehir seçin" searchPlaceholder="Şehir ara…" emptyText="Şehir bulunamadı." />
    </Field>
  ),
  Invalid: () => (
    <Field label="Teslimat şehri" error="Bir şehir seçin." className="w-72">
      <Combobox options={CITIES} invalid placeholder="Şehir seçin" />
    </Field>
  ),
  Disabled: () => <Combobox options={CITIES} disabled defaultValue="izmir" aria-label="Pasif şehir" className="w-72" />,
};

export const calendar: WebCaseSet<"calendar"> = {
  Single: () => <SingleCalendar />,
  Range: () => <RangeCalendar />,
  Limited: () => (
    <Calendar mode="single" locale={tr} defaultMonth={new Date(2026, 11, 1)} disabled={{ before: new Date(2026, 11, 5) }} labels={{ labelNav: () => "Sınırlı" }} className="rounded-md border border-line" />
  ),
};

export const datePicker: WebCaseSet<"date-picker"> = {
  Default: () => (
    <Field label="Teslim tarihi" description="Kargo bu tarihte çıkar." className="w-72">
      <DatePicker locale="tr-TR" placeholder="Tarih seçin" />
    </Field>
  ),
  Invalid: () => (
    <Field label="Doğum tarihi" error="Tarih seçin." className="w-72">
      <DatePicker locale="tr-TR" invalid />
    </Field>
  ),
  Disabled: () => <DatePicker locale="tr-TR" disabled placeholder="Pasif tarih" className="w-72" />,
};
