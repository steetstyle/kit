import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Resizable" } satisfies Meta;
export default meta;

export const ResizableStory: StoryObj = {
  name: "Resizable",
  render: () => (
    <div className="flex flex-col gap-6">
      <ResizablePanelGroup orientation="horizontal" className="h-40 max-w-xl rounded-md border border-line">
        <ResizablePanel defaultSize={30} minSize={15}>
          <div className="flex h-full items-center justify-center text-body-md">Liste</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Liste genişliği" />
        <ResizablePanel defaultSize={70}>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={60}>
              <div className="flex h-full items-center justify-center text-body-md">Ayrıntı</div>
            </ResizablePanel>
            <ResizableHandle aria-label="Ayrıntı yüksekliği" />
            <ResizablePanel defaultSize={40}>
              <div className="flex h-full items-center justify-center text-body-md">Notlar</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", {
      name: "Liste genişliği",
    });
    await expect(handle).toBeVisible();
    handle.focus();
    const before = handle.getAttribute("aria-valuenow");
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle.getAttribute("aria-valuenow")).not.toBe(before);
  },
};
