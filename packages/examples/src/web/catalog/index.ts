import type { ComponentId, Render } from "../../shared/catalog";
import * as charts from "./charts";
import * as chatCases from "./chat";
import * as data from "./data";
import * as feedback from "./feedback";
import * as forms from "./forms";
import * as layout from "./layout";
import * as navigation from "./navigation";
import * as overlays from "./overlays";
import * as primitives from "./primitives";

/** Every web case, by component id and case name (see shared/catalog.ts). */
export const WEB_CASES: Record<ComponentId, Record<string, Render>> = {
  "aspect-ratio": primitives.aspectRatio,
  avatar: primitives.avatar,
  badge: primitives.badge,
  button: primitives.button,
  kbd: primitives.kbd,
  progress: primitives.progress,
  separator: primitives.separator,
  skeleton: primitives.skeleton,
  spinner: primitives.spinner,
  label: forms.label,
  input: forms.input,
  textarea: forms.textarea,
  field: forms.field,
  checkbox: forms.checkbox,
  "radio-group": forms.radioGroup,
  switch: forms.switchCases,
  select: forms.select,
  slider: forms.slider,
  toggle: forms.toggle,
  "toggle-group": forms.toggleGroup,
  "input-group": forms.inputGroup,
  "input-otp": forms.inputOtp,
  combobox: forms.combobox,
  calendar: forms.calendar,
  "date-picker": forms.datePicker,
  dialog: overlays.dialog,
  "alert-dialog": overlays.alertDialog,
  drawer: overlays.drawer,
  sheet: overlays.sheet,
  popover: overlays.popover,
  "hover-card": overlays.hoverCard,
  tooltip: overlays.tooltip,
  "dropdown-menu": overlays.dropdownMenu,
  "context-menu": overlays.contextMenu,
  menubar: overlays.menubar,
  command: overlays.command,
  breadcrumb: navigation.breadcrumb,
  "navigation-menu": navigation.navigationMenu,
  pagination: navigation.pagination,
  tabs: navigation.tabs,
  sidebar: navigation.sidebar,
  alert: feedback.alert,
  empty: feedback.empty,
  toast: feedback.toastCases,
  accordion: layout.accordion,
  collapsible: layout.collapsible,
  resizable: layout.resizable,
  "scroll-area": layout.scrollArea,
  page: layout.page,
  "button-group": layout.buttonGroup,
  card: data.card,
  item: data.item,
  table: data.table,
  "data-table": data.dataTable,
  carousel: data.carousel,
  chart: charts.chart,
  chat: chatCases.chat,
};
