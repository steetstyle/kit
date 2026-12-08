import { Button } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlusIcon } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Kaydet", onClick: fn() },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "outline", "ghost", "destructive", "destructive-outline", "link"] },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "icon-sm", "icon", "icon-lg"] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Kaydet" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      {(["primary", "secondary", "outline", "ghost", "destructive", "destructive-outline", "link"] as const).map((v) => (
        <Button key={v} {...args} variant={v}>{v}</Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {(["xs", "sm", "md", "lg"] as const).map((s) => (
        <Button key={s} {...args} size={s}>{s}</Button>
      ))}
      <Button {...args} size="icon" aria-label="Ekle"><PlusIcon /></Button>
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <Button {...args} loading>Gönderiliyor</Button>
      <Button {...args} disabled>Pasif</Button>
      <Button {...args} variant="outline" disabled>Pasif</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const busy = within(canvasElement).getByRole("button", { name: /Gönderiliyor/ });
    await expect(busy).toBeDisabled();
    await expect(busy).toHaveAttribute("aria-busy", "true");
  },
};

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="outline">
      <a href="#docs">Belgeler</a>
    </Button>
  ),
};
