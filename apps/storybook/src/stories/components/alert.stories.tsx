import { Alert, AlertDescription, AlertTitle } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Alert" } satisfies Meta;
export default meta;

export const Alerts: StoryObj = {
  name: "Overview",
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
