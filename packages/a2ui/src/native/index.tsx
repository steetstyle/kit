// A2UI basic catalog drawn with @kit/ui-native (iOS, Android and react-native-web).
import {
  AspectRatio,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  DatePicker,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Field,
  Icon,
  Input,
  InputGroup,
  InputGroupInput,
  InputGroupText,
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
import { Image, Linking, Pressable, ScrollView, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { normalizeHeadings, parseMarkdown, type Inline } from "../core/markdown.ts";
import type { Action } from "../core/types.ts";
import { BASIC_TEXT_VARIANT, HEADING_LEVEL, kitButton, type TextStyle } from "../core/kit-catalog.ts";
import { ICON_SIZE_CLASS, layoutClasses, PADDING_CLASS, pick, SurfaceContext, TEXT_ALIGN_CLASS, TEXT_STYLE_CLASS, useChildSurface, useToneClass } from "../react/kit.ts";
import { useA2uiRenderers } from "../react/provider.tsx";
import { ALIGN, checkFunctions, ICON_NAMES, JUSTIFY, safeMediaUrl, stepOf, useInputValue, useSurfaceTree, type Catalog, type NodeProps, type SurfaceProps } from "../react/surface.tsx";
import { a11yLabel, a11yProps, flexStyle, lucideIcon, nativeKitNodes } from "./kit.tsx";
import { nativeSharedNodes } from "./ui.tsx";

export { MessageProcessor } from "../core/processor.ts";
export { describeKitCatalog, KIT_CATALOG_ID, KIT_COMPONENTS, KIT_PATTERNS, kitCatalogJson } from "../core/kit-catalog.ts";
export type { Catalog, NodeProps } from "../react/surface.tsx";
export { A2uiProvider } from "./provider.tsx";
export { defineA2uiComponent, useA2ui, useA2uiCatalogJson, useA2uiCatalogText, useA2uiFunctions, useA2uiProcessor, type A2uiComponent, type A2uiConnections, type A2uiProviderProps } from "../react/provider.tsx";
export { useInputValue, type RenderContext } from "../react/surface.tsx";
export { DecisionsInspector, type DecisionsInspectorProps } from "./decisions.tsx";
export { DecisionFlow, type DecisionFlowDensity, type DecisionFlowMode, type DecisionFlowProps } from "./decision-flow.tsx";
export {
  useDecisionFlow,
  buildFlow,
  flowWords,
  pathThrough,
  summaryOf,
  onlyPath,
  whatIf,
  counterfactuals,
  suggestionsFor,
  counterfactualWords,
  seek,
  thresholdsIn,
  type Counterfactual,
  type Threshold,
  type Suggestion,
  type FlowModel,
  type FlowStep,
  type FlowNode,
  type WhatIfEvaluate,
  type WhatIfResult,
} from "../react/decision-flow.ts";
export { useDecisionEngine, useSurfaceDecisions } from "../react/decisions-model.ts";
export { DecisionEngine, describeDecisionLanguage, type DecisionGraph, type JournalEntry, type Operation } from "@kit/decisions";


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
  const text = ctx.string(node.text);
  const basic = typeof node.variant === "string" ? BASIC_TEXT_VARIANT[node.variant] : undefined;
  const style = typeof node.style === "string" && node.style in TEXT_STYLE_CLASS ? (node.style as TextStyle) : (basic?.style ?? "body-md");
  const heading = node.style === undefined ? (basic?.level ?? HEADING_LEVEL[style]) : HEADING_LEVEL[style];
  const quiet = style === "caption" || style === "footnote";
  const tone = useToneClass(node.tone, quiet ? "subtle" : "default");
  const className = cn(TEXT_STYLE_CLASS[style], node.tone !== undefined || quiet ? tone : undefined, pick(TEXT_ALIGN_CLASS, node.align));
  const a11y = a11yProps(ctx, node);
  const blocks = heading ? parseMarkdown(text) : undefined;
  if (heading && blocks?.length === 1 && blocks[0].type === "paragraph") {
    return (
      <View style={flexStyle(node)}>
        <Text role="heading" className={className} {...a11y}>
          <InlineNodes nodes={blocks[0].children} />
        </Text>
      </View>
    );
  }
  return (
    <View style={flexStyle(node)} {...a11y}>
      <Markdown text={text} textClassName={className} />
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
  const m = typeof node.ratio === "string" ? /^(\d+):(\d+)$/.exec(node.ratio) : null;
  if (m) {
    return (
      <AspectRatio ratio={Number(m[1]) / Number(m[2])} style={flexStyle(node) as object} className="w-full overflow-hidden rounded-md">
        <Image
          source={{ uri: url }}
          resizeMode={FIT[(node.fit as keyof typeof FIT) ?? "cover"] ?? "cover"}
          accessibilityIgnoresInvertColors
          alt={description}
          aria-hidden={description ? undefined : true}
          className="size-full"
        />
      </AspectRatio>
    );
  }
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
  const size = pick(ICON_SIZE_CLASS, node.size, "md");
  const tone = useToneClass(node.tone);
  if (name && typeof name === "object" && "svgPath" in (name as object)) {
    return (
      <View role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={size}>
        <Svg viewBox="0 0 24 24" width="100%" height="100%">
          <Path d={ctx.string((name as { svgPath: unknown }).svgPath)} fill="currentColor" />
        </Svg>
      </View>
    );
  }
  const key = ctx.string(name) as keyof typeof ICON_NAMES;
  const Comp = ((Lucide as unknown as Record<string, LucideIcon>)[ICON_NAMES[key] ?? "CircleHelp"] ?? Lucide.CircleHelp) as LucideIcon;
  return (
    <View role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Icon as={Comp} className={cn(size, tone)} />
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
  const surface = useChildSurface(node.surface);
  const a11y = a11yProps(ctx, node);
  return (
    <SurfaceContext.Provider value={surface}>
      <View
        style={[flexStyle(node), { flexDirection: direction, justifyContent: JUSTIFY[(node.justify as keyof typeof JUSTIFY) ?? "start"], alignItems: ALIGN[(node.align as keyof typeof ALIGN) ?? "stretch"] }]}
        className={cn(layoutClasses(node), direction === "row" && node.wrap !== false && "flex-wrap")}
        role={a11y["aria-label"] ? "group" : undefined}
        {...a11y}
      >
        {ctx.children(node.children)}
      </View>
    </SurfaceContext.Provider>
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
    <ScrollView horizontal role="list" aria-label={a11yLabel(ctx, node)} contentContainerStyle={align} contentContainerClassName={layoutClasses({ gap: node.gap })} style={flexStyle(node)}>
      {items}
    </ScrollView>
  ) : (
    <View role="list" aria-label={a11yLabel(ctx, node)} style={[flexStyle(node), align]} className={layoutClasses({ gap: node.gap })}>
      {items}
    </View>
  );
}

function CardNode({ node, ctx }: NodeProps) {
  const title = node.title === undefined ? undefined : ctx.string(node.title);
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  return (
    <SurfaceContext.Provider value="surface-1">
      <Card style={flexStyle(node)} {...a11yProps(ctx, node)}>
        {title || description ? (
          <CardHeader>
            {title ? <CardTitle role="heading">{title}</CardTitle> : null}
            {description ? <CardDescription>{description}</CardDescription> : null}
          </CardHeader>
        ) : null}
        <CardContent className={node.padding === undefined ? undefined : pick(PADDING_CLASS, node.padding)}>{ctx.child(node.child)}</CardContent>
        {typeof node.footer === "string" ? (
          <CardFooter>
            <View className="min-w-0 flex-1">{ctx.child(node.footer)}</View>
          </CardFooter>
        ) : null}
      </Card>
    </SurfaceContext.Provider>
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
        <DialogHeader>
          <DialogTitle>{a11yLabel(ctx, node) ?? "Details"}</DialogTitle>
        </DialogHeader>
        <SurfaceContext.Provider value="popover">{ctx.child(node.content)}</SurfaceContext.Provider>
      </DialogContent>
    </Dialog>
  );
}

function DividerNode({ node }: NodeProps) {
  return <Separator orientation={node.axis === "vertical" ? "vertical" : "horizontal"} />;
}

function ButtonNode({ node, ctx }: NodeProps) {
  const failed = ctx.failedChecks(node);
  const Lead = typeof node.icon === "string" ? lucideIcon(ctx.string(node.icon)) : undefined;
  const child = typeof node.child === "string" ? ctx.processor.getSurface(ctx.surfaceId)?.components.get(node.child) : undefined;
  const iconOnly = child?.component === "Icon" && !Lead;
  const look = kitButton(node.variant, node.size, iconOnly);
  return (
    <Button
      style={flexStyle(node)}
      variant={look.variant}
      size={look.size}
      disabled={failed.length > 0}
      aria-label={a11yLabel(ctx, node)}
      // Why the button is disabled, read after its name.
      accessibilityHint={failed[0]}
      onPress={() => ctx.run(node.action as Action, node.id)}
    >
      {Lead ? <Icon as={Lead} /> : null}
      {ctx.child(node.child)}
    </Button>
  );
}

function TextFieldNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const [touched, setTouched] = React.useState(false);
  const error = touched ? ctx.failedChecks(node)[0] : undefined;
  const variant = node.variant as string | undefined;
  const email = checkFunctions(node).has("email");
  const prefix = node.prefix === undefined ? undefined : ctx.string(node.prefix);
  const suffix = node.suffix === undefined ? undefined : ctx.string(node.suffix);
  const common = {
    value,
    onChangeText: setValue,
    onBlur: () => setTouched(true),
    placeholder: node.placeholder === undefined ? undefined : ctx.string(node.placeholder),
  };
  return (
    <Field label={ctx.string(node.label)} description={node.description === undefined ? undefined : ctx.string(node.description)} error={error} style={flexStyle(node)}>
      {variant === "longText" ? (
        <Textarea {...common} />
      ) : prefix || suffix ? (
        // Prefix and suffix join the name, so "₺" and "KDV dahil" are read as well as seen.
        <InputGroup>
          {prefix ? <InputGroupText>{prefix}</InputGroupText> : null}
          <InputGroupInput
            {...common}
            aria-label={`${ctx.string(node.label)} (${[prefix, suffix].filter(Boolean).join(", ")})`}
            secureTextEntry={variant === "obscured"}
            keyboardType={variant === "number" ? "decimal-pad" : "default"}
          />
          {suffix ? <InputGroupText>{suffix}</InputGroupText> : null}
        </InputGroup>
      ) : (
        <Input
          {...common}
          secureTextEntry={variant === "obscured"}
          keyboardType={variant === "number" ? "decimal-pad" : email ? "email-address" : "default"}
          autoCapitalize={email || variant === "obscured" ? "none" : undefined}
          autoCorrect={email ? false : undefined}
          autoComplete={email ? "email" : undefined}
        />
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
  ...nativeKitNodes,
  ...nativeSharedNodes,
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
  const app = useA2uiRenderers();
  const merged = React.useMemo(() => ({ ...nativeCatalog, ...app, ...catalog }), [app, catalog]);
  const tree = useSurfaceTree({ processor, surfaceId, catalog: merged, Placeholder });
  if (!tree) return null;
  return <View className={cn("gap-2", className)}>{tree}</View>;
}
