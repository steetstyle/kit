// A2UI basic catalog drawn with @kit/ui-native (iOS, Android and react-native-web).
import {
  Button,
  Card,
  CardContent,
  Checkbox,
  DatePicker,
  Dialog,
  DialogContent,
  DialogTitle,
  Field,
  Icon,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Separator,
  Skeleton,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
} from "@kit/ui-native";
import { cn } from "@kit/ui-native/lib/utils";
import * as Lucide from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import * as React from "react";
import { Image, Linking, Pressable, ScrollView, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { normalizeHeadings, parseMarkdown, type Inline } from "../core/markdown.ts";
import type { Action } from "../core/types.ts";
import { ALIGN, ICON_NAMES, JUSTIFY, safeMediaUrl, stepOf, useInputValue, useSurfaceTree, type Catalog, type NodeProps, type SurfaceProps } from "../react/surface.tsx";

export { MessageProcessor } from "../core/processor.ts";
export type { Catalog, NodeProps } from "../react/surface.tsx";

const a11yLabel = (ctx: NodeProps["ctx"], node: NodeProps["node"]) => {
  const a = node["@accessibility"];
  return a?.label === undefined ? undefined : ctx.string(a.label);
};
const flexStyle = (node: NodeProps["node"]): ViewStyle | undefined => (typeof node.weight === "number" ? { flexGrow: node.weight, flexBasis: 0, minWidth: 0 } : undefined);

function InlineNodes({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) =>
        n.type === "text" ? (
          <React.Fragment key={i}>{n.text}</React.Fragment>
        ) : n.type === "code" ? (
          <Text key={i} variant="code" className="bg-surface-3">
            {n.text}
          </Text>
        ) : n.type === "link" ? (
          <Text key={i} role="link" className="text-on-surface-brand underline" onPress={() => Linking.openURL(n.href)}>
            <InlineNodes nodes={n.children} />
          </Text>
        ) : n.type === "strong" ? (
          <Text key={i} className="font-semibold">
            <InlineNodes nodes={n.children} />
          </Text>
        ) : (
          <Text key={i} className="italic">
            <InlineNodes nodes={n.children} />
          </Text>
        ),
      )}
    </>
  );
}

const HEADING = { 1: "h1", 2: "h2", 3: "h3", 4: "h3", 5: "label", 6: "label" } as const;

/** Markdown text as A2UI's Text component renders it. Exported for chat messages. */
export function Markdown({ text, className, textClassName, headingLevel = 2 }: { text: string; className?: string; textClassName?: string; headingLevel?: number }) {
  const blocks = React.useMemo(() => normalizeHeadings(parseMarkdown(text), headingLevel), [text, headingLevel]);
  return (
    <View className={cn("gap-3", className)}>
      {blocks.map((b, i) => {
        if (b.type === "heading")
          return (
            <Text key={i} variant={HEADING[b.level]} aria-level={b.level} className={textClassName}>
              <InlineNodes nodes={b.children} />
            </Text>
          );
        if (b.type === "list")
          return (
            <View key={i} className="gap-1" role="list">
              {b.items.map((item, j) => (
                <View key={j} className="flex-row gap-2" role="listitem">
                  <Text className={textClassName}>{b.ordered ? `${j + 1}.` : "•"}</Text>
                  <Text className={cn("flex-1", textClassName)}>
                    <InlineNodes nodes={item} />
                  </Text>
                </View>
              ))}
            </View>
          );
        if (b.type === "code")
          return (
            <ScrollView key={i} horizontal className="rounded-md bg-surface-2 p-3">
              <Text variant="code">{b.text}</Text>
            </ScrollView>
          );
        return (
          <Text key={i} className={textClassName}>
            <InlineNodes nodes={b.children} />
          </Text>
        );
      })}
    </View>
  );
}

function TextNode({ node, ctx }: NodeProps) {
  const caption = node.variant === "caption";
  return (
    <View style={flexStyle(node)}>
      <Markdown text={ctx.string(node.text)} textClassName={caption ? "text-caption text-on-surface-subtle" : undefined} />
    </View>
  );
}

const IMAGE_SIZE = {
  icon: "size-6",
  avatar: "size-10 rounded-full",
  smallFeature: "size-20 rounded-md",
  mediumFeature: "aspect-video w-full max-w-xs rounded-md",
  largeFeature: "aspect-video w-full rounded-md",
  header: "h-40 w-full",
} as const;
const FIT = { contain: "contain", cover: "cover", fill: "stretch", none: "center", scaleDown: "contain" } as const;

function ImageNode({ node, ctx }: NodeProps) {
  const url = safeMediaUrl(ctx.string(node.url));
  if (!url) return null;
  const variant = (node.variant as keyof typeof IMAGE_SIZE) ?? "mediumFeature";
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  return (
    <Image
      source={{ uri: url }}
      resizeMode={FIT[(node.fit as keyof typeof FIT) ?? "fill"] ?? "stretch"}
      accessibilityIgnoresInvertColors
      alt={description}
      aria-hidden={description ? undefined : true}
      style={flexStyle(node) as object}
      className={IMAGE_SIZE[variant] ?? IMAGE_SIZE.mediumFeature}
    />
  );
}

function IconNode({ node, ctx }: NodeProps) {
  const name = node.name;
  const label = a11yLabel(ctx, node);
  if (name && typeof name === "object" && "svgPath" in (name as object)) {
    return (
      <View aria-label={label} aria-hidden={label ? undefined : true} className="size-icon-md">
        <Svg viewBox="0 0 24 24" width="100%" height="100%">
          <Path d={ctx.string((name as { svgPath: unknown }).svgPath)} fill="currentColor" />
        </Svg>
      </View>
    );
  }
  const key = ctx.string(name) as keyof typeof ICON_NAMES;
  const Comp = ((Lucide as unknown as Record<string, LucideIcon>)[ICON_NAMES[key] ?? "CircleHelp"] ?? Lucide.CircleHelp) as LucideIcon;
  return (
    <View aria-label={label} aria-hidden={label ? undefined : true}>
      <Icon as={Comp} />
    </View>
  );
}

/** React Native has no built-in player; media opens in the system player (expo-video / expo-audio can replace these). */
function MediaNode({ node, ctx, kind }: NodeProps & { kind: "video" | "audio" }) {
  const url = safeMediaUrl(ctx.string(node.url));
  if (!url) return null;
  const poster = kind === "video" && node.posterUrl !== undefined ? safeMediaUrl(ctx.string(node.posterUrl)) : undefined;
  const title = kind === "audio" && node.description !== undefined ? ctx.string(node.description) : a11yLabel(ctx, node);
  return (
    <Pressable
      role="button"
      aria-label={title ?? (kind === "video" ? "Play video" : "Play audio")}
      onPress={() => Linking.openURL(url)}
      className="w-full flex-row items-center gap-3 overflow-hidden rounded-md bg-surface-3 p-3 active:bg-overlay-pressed"
    >
      {poster ? <Image source={{ uri: poster }} className="h-16 w-28 rounded-sm" alt="" /> : null}
      <Icon as={Lucide.Play} />
      <Text className="flex-1" numberOfLines={1}>
        {title ?? url}
      </Text>
    </Pressable>
  );
}

function Flex({ node, ctx, direction }: NodeProps & { direction: "row" | "column" }) {
  return (
    <View
      style={[flexStyle(node), { flexDirection: direction, justifyContent: JUSTIFY[(node.justify as keyof typeof JUSTIFY) ?? "start"], alignItems: ALIGN[(node.align as keyof typeof ALIGN) ?? "stretch"] }]}
      className={cn("gap-2", direction === "row" && "flex-wrap")}
      role={node["@accessibility"] ? "group" : undefined}
      aria-label={a11yLabel(ctx, node)}
    >
      {ctx.children(node.children)}
    </View>
  );
}

function ListNode({ node, ctx }: NodeProps) {
  const horizontal = node.direction === "horizontal";
  const items = ctx.children(node.children).map((item, i) => (
    <View key={i} role="listitem">
      {item}
    </View>
  ));
  const align = { alignItems: ALIGN[(node.align as keyof typeof ALIGN) ?? "stretch"] };
  return horizontal ? (
    <ScrollView horizontal role="list" aria-label={a11yLabel(ctx, node)} contentContainerStyle={align} contentContainerClassName="gap-2" style={flexStyle(node)}>
      {items}
    </ScrollView>
  ) : (
    <View role="list" aria-label={a11yLabel(ctx, node)} style={[flexStyle(node), align]} className="gap-2">
      {items}
    </View>
  );
}

function CardNode({ node, ctx }: NodeProps) {
  return (
    <Card style={flexStyle(node)}>
      <CardContent>{ctx.child(node.child)}</CardContent>
    </Card>
  );
}

function TabsNode({ node, ctx }: NodeProps) {
  const tabs = (node.tabs as { title: unknown; child: string }[]) ?? [];
  const [value, setValue] = React.useState("0");
  return (
    <Tabs value={value} onValueChange={setValue} style={flexStyle(node)}>
      <TabsList>
        {tabs.map((t, i) => (
          <TabsTrigger key={i} value={String(i)}>
            <Text>{ctx.string(t.title)}</Text>
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t, i) => (
        <TabsContent key={i} value={String(i)} className="pt-2">
          {ctx.child(t.child)}
        </TabsContent>
      ))}
    </Tabs>
  );
}

/** The trigger is any component (usually a Button); a press inside it opens the content. */
function ModalNode({ node, ctx }: NodeProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <View onTouchEnd={() => setOpen(true)} {...({ onClickCapture: () => setOpen(true) } as object)}>
        {ctx.child(node.trigger)}
      </View>
      <DialogContent>
        <DialogTitle className="sr-only">{a11yLabel(ctx, node) ?? "Details"}</DialogTitle>
        {ctx.child(node.content)}
      </DialogContent>
    </Dialog>
  );
}

function DividerNode({ node }: NodeProps) {
  return <Separator orientation={node.axis === "vertical" ? "vertical" : "horizontal"} />;
}

const BUTTON_VARIANT = { default: "secondary", primary: "primary", borderless: "ghost" } as const;

function ButtonNode({ node, ctx }: NodeProps) {
  const failed = ctx.failedChecks(node);
  return (
    <Button
      style={flexStyle(node)}
      variant={BUTTON_VARIANT[(node.variant as keyof typeof BUTTON_VARIANT) ?? "default"]}
      disabled={failed.length > 0}
      aria-label={a11yLabel(ctx, node)}
      onPress={() => ctx.run(node.action as Action, node.id)}
    >
      {ctx.child(node.child)}
    </Button>
  );
}

function TextFieldNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const [touched, setTouched] = React.useState(false);
  const error = touched ? ctx.failedChecks(node)[0] : undefined;
  const variant = node.variant as string | undefined;
  const common = {
    value,
    onChangeText: setValue,
    onBlur: () => setTouched(true),
    placeholder: node.placeholder === undefined ? undefined : ctx.string(node.placeholder),
  };
  return (
    <Field label={ctx.string(node.label)} error={error} style={flexStyle(node)}>
      {variant === "longText" ? (
        <Textarea {...common} />
      ) : (
        <Input {...common} secureTextEntry={variant === "obscured"} keyboardType={variant === "number" ? "decimal-pad" : "default"} />
      )}
    </Field>
  );
}

function CheckBoxNode({ node, ctx }: NodeProps) {
  const [checked, setChecked] = useInputValue(ctx, node.value, ctx.boolean);
  const id = React.useId();
  const error = ctx.failedChecks(node)[0];
  return (
    <View className="gap-1" style={flexStyle(node)}>
      <View className="flex-row items-center gap-2">
        <Checkbox checked={checked} onCheckedChange={setChecked} aria-labelledby={id} aria-invalid={error ? true : undefined} />
        <Label nativeID={id} onPress={() => setChecked(!checked)}>
          {ctx.string(node.label)}
        </Label>
      </View>
      {error ? (
        <Text variant="caption" className="text-on-surface-negative">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function ChoicePickerNode({ node, ctx }: NodeProps) {
  const [selected, setSelected] = useInputValue(ctx, node.value, ctx.strings);
  const [filter, setFilter] = React.useState("");
  const multiple = node.variant === "multipleSelection";
  const chips = node.displayStyle === "chips";
  const options = ((node.options as { label: unknown; value: string }[]) ?? [])
    .map((o) => ({ value: o.value, label: ctx.string(o.label) }))
    .filter((o) => !filter || o.label.toLocaleLowerCase().includes(filter.toLocaleLowerCase()));
  const title = node.label === undefined ? undefined : ctx.string(node.label);
  const groupId = React.useId();
  return (
    <View role="group" aria-labelledby={title ? groupId : undefined} className="gap-2" style={flexStyle(node)}>
      {title ? (
        <Text nativeID={groupId} variant="label">
          {title}
        </Text>
      ) : null}
      {node.filterable ? <Input value={filter} onChangeText={setFilter} placeholder="Filter…" aria-label={title ? `${title}: filter` : "Filter"} /> : null}
      {chips ? (
        multiple ? (
          <ToggleGroup type="multiple" variant="outline" value={selected} onValueChange={setSelected} className="flex-wrap">
            {options.map((o) => (
              <ToggleGroupItem key={o.value} value={o.value}>
                <Text>{o.label}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : (
          <ToggleGroup type="single" variant="outline" value={selected[0]} onValueChange={(v) => setSelected(v ? [v] : [])} className="flex-wrap">
            {options.map((o) => (
              <ToggleGroupItem key={o.value} value={o.value}>
                <Text>{o.label}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )
      ) : multiple ? (
        options.map((o) => {
          const on = selected.includes(o.value);
          const toggle = () => setSelected(on ? selected.filter((v) => v !== o.value) : [...selected, o.value]);
          return (
            <View key={o.value} className="flex-row items-center gap-2">
              <Checkbox checked={on} onCheckedChange={toggle} aria-labelledby={`${groupId}-${o.value}`} />
              <Label nativeID={`${groupId}-${o.value}`} onPress={toggle}>
                {o.label}
              </Label>
            </View>
          );
        })
      ) : (
        <RadioGroup value={selected[0] ?? ""} onValueChange={(v) => setSelected([v])} className="gap-2">
          {options.map((o) => (
            <View key={o.value} className="flex-row items-center gap-2">
              <RadioGroupItem value={o.value} aria-labelledby={`${groupId}-${o.value}`} />
              <Label nativeID={`${groupId}-${o.value}`} onPress={() => setSelected([o.value])}>
                {o.label}
              </Label>
            </View>
          ))}
        </RadioGroup>
      )}
    </View>
  );
}

function SliderNode({ node, ctx }: NodeProps) {
  const min = Number(node.min ?? 0);
  const max = Number(node.max ?? 100);
  const [value, setValue] = useInputValue(ctx, node.value, (v) => ctx.number(v) ?? min);
  const title = node.label === undefined ? undefined : ctx.string(node.label);
  const id = React.useId();
  return (
    <View className="gap-2" style={flexStyle(node)}>
      {title ? (
        <View className="flex-row justify-between">
          <Text nativeID={id} variant="label">
            {title}
          </Text>
          <Text className="text-on-surface-subtle">{value}</Text>
        </View>
      ) : null}
      <Slider min={min} max={max} step={stepOf(min, max, node.steps as number | undefined)} value={[value]} onValueChange={(v) => setValue(v[0])} aria-labelledby={title ? id : undefined} aria-label={title ? undefined : a11yLabel(ctx, node)} />
    </View>
  );
}

function DateTimeNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const enableDate = node.enableDate === true || node.enableTime !== true;
  const enableTime = node.enableTime === true;
  const title = node.label === undefined ? undefined : ctx.string(node.label);
  const [datePart, timePart = ""] = value.includes("T") ? value.split("T") : enableDate ? [value, ""] : ["", value];
  const date = datePart ? new Date(`${datePart}T00:00:00`) : undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  const write = (d: string, t: string) => setValue(enableDate && enableTime ? `${d}T${t || "00:00"}` : enableDate ? d : t);
  const dateId = React.useId();
  return (
    <View className="gap-1.5" style={flexStyle(node)}>
      {title ? (
        <Text nativeID={dateId} variant="label">
          {title}
        </Text>
      ) : null}
      <View className="flex-row gap-2">
        {enableDate ? (
          <View className="flex-1">
            <DatePicker locale={ctx.processor.options.locale} aria-labelledby={title ? dateId : undefined} value={date} onValueChange={(d) => write(d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "", timePart.slice(0, 5))} />
          </View>
        ) : null}
        {enableTime ? (
          <Input
            aria-label={title ? `${title}: time` : "Time"}
            placeholder="SS:dd"
            keyboardType="numbers-and-punctuation"
            value={timePart.slice(0, 5)}
            onChangeText={(t) => /^\d{0,2}:?\d{0,2}$/.test(t) && write(datePart, t)}
            className="w-24"
          />
        ) : null}
      </View>
    </View>
  );
}

export const nativeCatalog: Catalog = {
  Text: TextNode,
  Image: ImageNode,
  Icon: IconNode,
  Video: (p) => <MediaNode {...p} kind="video" />,
  AudioPlayer: (p) => <MediaNode {...p} kind="audio" />,
  Row: (p) => <Flex {...p} direction="row" />,
  Column: (p) => <Flex {...p} direction="column" />,
  List: ListNode,
  Card: CardNode,
  Tabs: TabsNode,
  Modal: ModalNode,
  Divider: DividerNode,
  Button: ButtonNode,
  TextField: TextFieldNode,
  CheckBox: CheckBoxNode,
  ChoicePicker: ChoicePickerNode,
  Slider: SliderNode,
  DateTimeInput: DateTimeNode,
};

function Placeholder({ reason, type }: { id: string; reason: "missing" | "unknown" | "cycle"; type?: string }) {
  if (reason === "missing") return <Skeleton className="h-control-md w-full" aria-hidden />;
  return <Text variant="caption">{reason === "unknown" ? `Unsupported component: ${type}` : "Component loop"}</Text>;
}

export interface A2uiSurfaceProps extends SurfaceProps {
  catalog?: Catalog;
  className?: string;
}

/** Draws one A2UI surface. Feed agent messages to the processor; actions come out through its onMessage. */
export function A2uiSurface({ processor, surfaceId, catalog, className }: A2uiSurfaceProps) {
  const merged = React.useMemo(() => ({ ...nativeCatalog, ...catalog }), [catalog]);
  const tree = useSurfaceTree({ processor, surfaceId, catalog: merged, Placeholder });
  if (!tree) return null;
  return <View className={cn("gap-2", className)}>{tree}</View>;
}
