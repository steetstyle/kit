import {
  Button,
  Calendar,
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  Icon,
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
  Text,
  Textarea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  type DateRange,
} from "@kit/ui-native";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, CopyIcon, ItalicIcon, SearchIcon, UnderlineIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";
import { CITIES, SELECT_CITIES, TOPPINGS } from "../../shared/form-demo";

const row = "flex-row items-center gap-2";

/** A control and its label; pressing the label changes the control, as a web <label> does. */
function Choice({ id, label, onPress, disabled, children }: { id: string; label: string; onPress?: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <View className={row}>
      {children}
      <Label nativeID={id} onPress={onPress} disabled={disabled}>
        {label}
      </Label>
    </View>
  );
}

function Check({ id, label, initial = false, disabled }: { id: string; label: string; initial?: boolean; disabled?: boolean }) {
  const [on, setOn] = React.useState(initial);
  return (
    <Choice id={id} label={label} onPress={disabled ? undefined : () => setOn((v) => !v)} disabled={disabled}>
      <Checkbox checked={on} onCheckedChange={setOn} disabled={disabled} aria-labelledby={id} />
    </Choice>
  );
}

/** A parent box that is indeterminate while only some of its children are checked. */
function Toppings() {
  const [picked, setPicked] = React.useState<string[]>([TOPPINGS[0]!]);
  const all = picked.length === TOPPINGS.length ? true : picked.length ? "indeterminate" : false;
  return (
    <View className="gap-3">
      <Choice id="cb-all" label="Tüm süslemeler" onPress={() => setPicked(all === true ? [] : TOPPINGS)}>
        <Checkbox checked={all} onCheckedChange={(c) => setPicked(c ? TOPPINGS : [])} aria-labelledby="cb-all" />
      </Choice>
      <View className="gap-3 pl-6">
        {TOPPINGS.map((t, i) => {
          const on = picked.includes(t);
          const toggle = () => setPicked((p) => (on ? p.filter((x) => x !== t) : [...p, t]));
          return (
            <Choice key={t} id={`cb-top-${i}`} label={t} onPress={toggle}>
              <Checkbox checked={on} onCheckedChange={toggle} aria-labelledby={`cb-top-${i}`} />
            </Choice>
          );
        })}
      </View>
    </View>
  );
}

function Toggler({ id, label, initial = false, disabled }: { id: string; label: string; initial?: boolean; disabled?: boolean }) {
  const [on, setOn] = React.useState(initial);
  return (
    <Choice id={id} label={label} onPress={disabled ? undefined : () => setOn((v) => !v)} disabled={disabled}>
      <Switch checked={on} onCheckedChange={setOn} disabled={disabled} aria-labelledby={id} />
    </Choice>
  );
}

function Shipping({ horizontal, disabled }: { horizontal?: boolean; disabled?: boolean }) {
  const [value, setValue] = React.useState("standart");
  const key = `${horizontal ? "h" : "v"}${disabled ? "d" : ""}`;
  return (
    <RadioGroup value={value} onValueChange={setValue} disabled={disabled} aria-label="Kargo" className={horizontal ? "flex-row gap-4" : "gap-3"}>
      {[
        ["standart", "Standart"],
        ["hizli", "Hızlı"],
      ].map(([v, l]) => (
        <Choice key={v} id={`r-${key}-${v}`} label={l} onPress={disabled ? undefined : () => setValue(v)} disabled={disabled}>
          <RadioGroupItem value={v} aria-labelledby={`r-${key}-${v}`} />
        </Choice>
      ))}
    </RadioGroup>
  );
}

/** Forwards what Field gives its control (nativeID, aria-*), as a Select placed directly in a Field gets it. */
function CitySelect({ placeholder, initial, ...props }: React.ComponentProps<typeof Select> & { placeholder?: string; initial?: string }) {
  const city = CITIES.find((c) => c.value === initial);
  return (
    <Select defaultValue={city} {...props}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder ?? ""} />
      </SelectTrigger>
      <SelectContent>
        {SELECT_CITIES.map((c) => (
          <SelectItem key={c.value} value={c.value} label={c.label} />
        ))}
      </SelectContent>
    </Select>
  );
}

function Volume({ disabled }: { disabled?: boolean }) {
  const [value, setValue] = React.useState([disabled ? 60 : 40]);
  const id = disabled ? "slider-pasif" : "slider-ses";
  return (
    <View className="gap-2">
      <Label nativeID={id} disabled={disabled}>
        {disabled ? "Pasif" : `Ses düzeyi: ${value[0]}`}
      </Label>
      <Slider value={value} onValueChange={setValue} disabled={disabled} aria-labelledby={id} />
    </View>
  );
}

function PriceRange() {
  const [value, setValue] = React.useState([250, 750]);
  return (
    <View className="gap-2">
      <Label nativeID="slider-fiyat">{`Fiyat aralığı: ${value[0]} – ${value[1]} ₺`}</Label>
      <Slider value={value} onValueChange={setValue} max={1000} step={50} aria-labelledby="slider-fiyat" />
    </View>
  );
}

function Code({ length, invalid, disabled, initial = "", label }: { length: number; invalid?: boolean; disabled?: boolean; initial?: string; label?: string }) {
  const [code, setCode] = React.useState(initial);
  const half = length / 2;
  const slots = (from: number, to: number) => (
    <InputOTPGroup>
      {Array.from({ length: to - from }, (_, i) => (
        <InputOTPSlot key={from + i} index={from + i} />
      ))}
    </InputOTPGroup>
  );
  return (
    <InputOTP maxLength={length} value={code} onChange={setCode} pattern={REGEXP_ONLY_DIGITS} invalid={invalid} disabled={disabled} aria-label={label}>
      {length === 6 ? (
        <>
          {slots(0, half)}
          <InputOTPSeparator />
          {slots(half, length)}
        </>
      ) : (
        slots(0, length)
      )}
    </InputOTP>
  );
}

function SingleCalendar() {
  const [day, setDay] = React.useState<Date | undefined>(new Date(2026, 11, 10));
  return <Calendar mode="single" locale="tr-TR" selected={day} onSelect={setDay} className="self-start rounded-md border border-line" />;
}

function RangeCalendar() {
  const [range, setRange] = React.useState<DateRange | undefined>({ from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) });
  return <Calendar mode="range" locale="tr-TR" selected={range} onSelect={setRange} className="self-start rounded-md border border-line" />;
}

function PickDate({ invalid, disabled, placeholder = "Tarih seçin" }: { invalid?: boolean; disabled?: boolean; placeholder?: string }) {
  const [date, setDate] = React.useState<Date | undefined>();
  return <DatePicker locale="tr-TR" value={date} onValueChange={setDate} invalid={invalid} disabled={disabled} placeholder={placeholder} />;
}

export const label: NativeCases<"label"> = {
  Text: () => <Label>Ad soyad</Label>,
  Control: () => <Check id="label-terms" label="Koşulları okudum" />,
};

export const input: NativeCases<"input"> = {
  Default: () => <Input placeholder="Şule Yılmaz" aria-label="Ad soyad" />,
  Invalid: () => <Input keyboardType="email-address" autoCapitalize="none" defaultValue="sule@" invalid aria-label="E-posta" />,
  Disabled: () => <Input editable={false} defaultValue="Değiştirilemez" aria-label="Pasif alan" />,
};

export const textarea: NativeCases<"textarea"> = {
  Default: () => <Textarea placeholder="Kapıda ödeme istiyorum…" aria-label="Not" />,
  Disabled: () => <Textarea editable={false} defaultValue="Değiştirilemez" aria-label="Pasif not" />,
};

export const field: NativeCases<"field"> = {
  Description: () => (
    <Field label="Ad soyad" description="Faturada görünür.">
      <Input placeholder="Şule Yılmaz" />
    </Field>
  ),
  Error: () => (
    <Field label="E-posta" error="Geçerli bir e-posta yazın.">
      <Input keyboardType="email-address" autoCapitalize="none" defaultValue="sule@" />
    </Field>
  ),
  Required: () => (
    <Field label="Teslimat şehri" required error="Bir şehir seçin.">
      <CitySelect placeholder="Şehir seçin" />
    </Field>
  ),
};

export const checkbox: NativeCases<"checkbox"> = {
  States: () => (
    <View className="gap-3">
      <Check id="cb-on" label="Seçili" initial />
      <Check id="cb-off" label="Seçili değil" />
    </View>
  ),
  Indeterminate: () => <Toppings />,
  Disabled: () => <Check id="cb-disabled" label="Pasif" disabled />,
};

export const radioGroup: NativeCases<"radio-group"> = {
  Vertical: () => <Shipping />,
  Horizontal: () => <Shipping horizontal />,
  Disabled: () => <Shipping disabled />,
};

export const switchCases: NativeCases<"switch"> = {
  States: () => (
    <View className="gap-3">
      <Toggler id="sw-on" label="Bildirimler" initial />
      <Toggler id="sw-off" label="Kampanyalar" />
    </View>
  ),
  Disabled: () => <Toggler id="sw-disabled" label="Pasif" disabled />,
};

export const select: NativeCases<"select"> = {
  Default: () => (
    <Field label="Şehir">
      <CitySelect initial="izmir" />
    </Field>
  ),
  Placeholder: () => (
    <Field label="Teslimat şehri">
      <CitySelect placeholder="Şehir seçin" />
    </Field>
  ),
  Invalid: () => (
    <Field label="Fatura şehri" error="Bir şehir seçin.">
      <CitySelect placeholder="Şehir seçin" />
    </Field>
  ),
  Disabled: () => (
    <Field label="Pasif şehir">
      <CitySelect initial="ankara" disabled />
    </Field>
  ),
};

export const slider: NativeCases<"slider"> = {
  Single: () => <Volume />,
  Range: () => <PriceRange />,
  Disabled: () => <Volume disabled />,
};

export const toggle: NativeCases<"toggle"> = {
  Variants: () => (
    <View className={row}>
      <Toggle aria-label="Kalın">
        <Icon as={BoldIcon} />
      </Toggle>
      <Toggle variant="outline" defaultPressed aria-label="İtalik">
        <Icon as={ItalicIcon} />
      </Toggle>
      <Toggle variant="outline">
        <Icon as={UnderlineIcon} />
        <Text>Altı çizili</Text>
      </Toggle>
    </View>
  ),
  Sizes: () => (
    <View className={row}>
      {(["sm", "md", "lg"] as const).map((s) => (
        <Toggle key={s} size={s} variant="outline" aria-label={`Kalın ${s}`}>
          <Icon as={BoldIcon} />
        </Toggle>
      ))}
    </View>
  ),
  Disabled: () => (
    <Toggle disabled aria-label="Pasif kalın">
      <Icon as={BoldIcon} />
    </Toggle>
  ),
};

export const toggleGroup: NativeCases<"toggle-group"> = {
  Single: () => (
    <ToggleGroup type="single" defaultValue="sol" aria-label="Hizalama">
      <ToggleGroupItem value="sol" aria-label="Sola hizala">
        <Icon as={AlignLeftIcon} />
      </ToggleGroupItem>
      <ToggleGroupItem value="orta" aria-label="Ortala">
        <Icon as={AlignCenterIcon} />
      </ToggleGroupItem>
      <ToggleGroupItem value="sag" aria-label="Sağa hizala">
        <Icon as={AlignRightIcon} />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  Multiple: () => (
    <ToggleGroup type="multiple" variant="outline" defaultValue={["kalin"]} aria-label="Yazı biçimi">
      <ToggleGroupItem value="kalin" aria-label="Kalın">
        <Icon as={BoldIcon} />
      </ToggleGroupItem>
      <ToggleGroupItem value="italik" aria-label="İtalik">
        <Icon as={ItalicIcon} />
      </ToggleGroupItem>
      <ToggleGroupItem value="alti" aria-label="Altı çizili">
        <Icon as={UnderlineIcon} />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  Disabled: () => (
    <ToggleGroup type="single" size="sm" disabled aria-label="Pasif grup">
      <ToggleGroupItem value="gun">
        <Text>Gün</Text>
      </ToggleGroupItem>
      <ToggleGroupItem value="hafta">
        <Text>Hafta</Text>
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const inputGroup: NativeCases<"input-group"> = {
  Icon: () => (
    <InputGroup>
      <InputGroupAddon>
        <Icon as={SearchIcon} />
      </InputGroupAddon>
      <InputGroupInput placeholder="Sipariş ara…" aria-label="Sipariş ara" />
    </InputGroup>
  ),
  Text: () => (
    <View className="gap-stack-form">
      <Field label="Web adresi">
        <InputGroup>
          <InputGroupText>https://</InputGroupText>
          <InputGroupInput defaultValue="çiçekçi" autoCapitalize="none" />
          <InputGroupText>.com.tr</InputGroupText>
        </InputGroup>
      </Field>
      <InputGroup>
        <InputGroupText>₺</InputGroupText>
        <InputGroupInput keyboardType="decimal-pad" defaultValue="1.240,00" aria-label="Tutar" />
      </InputGroup>
    </View>
  ),
  Button: () => (
    <InputGroup>
      <InputGroupInput editable={false} defaultValue="KUPON-ÇĞİ24" aria-label="Kupon kodu" />
      <InputGroupAddon>
        <Button variant="ghost" size="icon-sm" aria-label="Kopyala">
          <Icon as={CopyIcon} />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  ),
  Disabled: () => (
    <InputGroup>
      <InputGroupInput editable={false} defaultValue="Değiştirilemez" aria-label="Pasif alan" />
    </InputGroup>
  ),
};

export const inputOtp: NativeCases<"input-otp"> = {
  Digits: () => (
    <Field label="Doğrulama kodu" description="SMS ile gelen 6 haneli kod.">
      <Code length={6} />
    </Field>
  ),
  Invalid: () => (
    <Field label="Hatalı kod" error="Kod yanlış.">
      <Code length={4} initial="1234" invalid />
    </Field>
  ),
  Disabled: () => <Code length={4} disabled label="Pasif kod" />,
};

export const combobox: NativeCases<"combobox"> = {
  Default: () => (
    <Field label="Şehir" description="Yazarak arayın.">
      <Combobox options={CITIES} placeholder="Şehir seçin" searchPlaceholder="Şehir ara…" emptyText="Şehir bulunamadı." />
    </Field>
  ),
  Invalid: () => (
    <Field label="Teslimat şehri" error="Bir şehir seçin.">
      <Combobox options={CITIES} invalid placeholder="Şehir seçin" />
    </Field>
  ),
  Disabled: () => <Combobox options={CITIES} disabled defaultValue="izmir" aria-label="Pasif şehir" />,
};

export const calendar: NativeCases<"calendar"> = {
  Single: () => <SingleCalendar />,
  Range: () => <RangeCalendar />,
  Limited: () => (
    <Calendar mode="single" locale="tr-TR" defaultMonth={new Date(2026, 11, 1)} disabled={(d) => d < new Date(2026, 11, 5)} className="self-start rounded-md border border-line" />
  ),
};

export const datePicker: NativeCases<"date-picker"> = {
  Default: () => (
    <Field label="Teslim tarihi" description="Kargo bu tarihte çıkar.">
      <PickDate />
    </Field>
  ),
  Invalid: () => (
    <Field label="Doğum tarihi" error="Tarih seçin.">
      <PickDate invalid />
    </Field>
  ),
  Disabled: () => <PickDate disabled placeholder="Pasif tarih" />,
};
