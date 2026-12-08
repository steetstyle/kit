import { Alert, AlertDescription, AlertTitle, Badge, Button, Progress, Skeleton, Spinner, toast } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Feedback" } satisfies Meta;
export default meta;

const TONES = ["neutral", "brand", "positive", "warning", "negative", "info"] as const;

export const Badges: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["soft", "solid", "outline"] as const).map((a) => (
        <div key={a} className="flex flex-wrap gap-2">
          {TONES.map((t) => <Badge key={t} tone={t} appearance={a}>{t}</Badge>)}
        </div>
      ))}
    </div>
  ),
};

export const Alerts: StoryObj = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      {(["neutral", "info", "positive", "warning", "negative"] as const).map((t) => (
        <Alert key={t} tone={t}>
          <AlertTitle>{t} başlığı</AlertTitle>
          <AlertDescription>Kısa açıklama; ne oldu ve ne yapılmalı.</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};

export const Loading: StoryObj = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Progress value={64} aria-label="Yükleme" />
      <Spinner />
      <Skeleton className="h-control-md" />
    </div>
  ),
};

export const Toasts: StoryObj = {
  render: () => (
    <div className="flex gap-2">
      <Button onClick={() => toast("Taslak kaydedildi")}>Bilgi</Button>
      <Button variant="secondary" onClick={() => toast.success("Ödeme alındı")}>Başarılı</Button>
      <Button variant="destructive" onClick={() => toast.error("Kart reddedildi")}>Hata</Button>
    </div>
  ),
};
