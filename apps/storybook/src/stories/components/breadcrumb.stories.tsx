import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Breadcrumb" } satisfies Meta;
export default meta;

export const BreadcrumbStory: StoryObj = {
  name: "Breadcrumb",
  render: () => (
    <Breadcrumb aria-label="Konum">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Ana sayfa</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis label="Diğer sayfalar" />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Siparişler</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Sipariş no. 1042 — Şule Yılmaz</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Konum" })).toBeInTheDocument();
    await expect(canvas.getByText("Sipariş no. 1042 — Şule Yılmaz")).toHaveAttribute("aria-current", "page");
  },
};
