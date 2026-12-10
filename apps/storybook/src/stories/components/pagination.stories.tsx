import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Pagination" } satisfies Meta;
export default meta;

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
