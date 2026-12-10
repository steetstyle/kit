import { Button, toast } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Toast" } satisfies Meta;
export default meta;

export const Toasts: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="flex gap-2">
      <Button onClick={() => toast("Taslak kaydedildi")}>Bilgi</Button>
      <Button variant="secondary" onClick={() => toast.success("Ödeme alındı")}>
        Başarılı
      </Button>
      <Button variant="destructive" onClick={() => toast.error("Kart reddedildi")}>
        Hata
      </Button>
    </div>
  ),
};
