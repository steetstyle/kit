import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Navigation" } satisfies Meta;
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

export const PaginationStory: StoryObj = {
  name: "Pagination",
  render: () => (
    <Pagination aria-label="Sayfalar">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#">Önceki</PaginationPrevious>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis label="Diğer sayfalar" />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#">Sonraki</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const current = within(canvasElement).getByRole("link", { name: "2" });
    await expect(current).toHaveAttribute("aria-current", "page");
  },
};
