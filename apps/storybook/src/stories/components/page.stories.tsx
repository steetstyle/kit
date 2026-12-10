import {
  Button,
  Page,
  PageActions,
  PageHeader,
  PageSection,
  PageSectionHeader,
  PageSectionTitle,
  PageTitle,
  PageToolbar,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowDownUpIcon, SearchIcon } from "lucide-react";
import { expect, within } from "storybook/test";

const meta = {
  title: "Components/Page",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;

export const PageStory: StoryObj = {
  name: "Overview",
  render: () => (
    <Page>
      <PageHeader>
        <PageTitle>Siparişler</PageTitle>
        <PageActions>
          <Button variant="ghost" size="icon-sm" aria-label="Siparişlerde ara">
            <SearchIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Sırala">
            <ArrowDownUpIcon />
          </Button>
          <Button size="sm" className="ml-2">
            Yeni sipariş
          </Button>
        </PageActions>
      </PageHeader>
      <Tabs defaultValue="acik" className="gap-0">
        <PageToolbar>
          <TabsList variant="line" aria-label="Sipariş durumu" className="-ml-3">
            <TabsTrigger value="acik">Açık</TabsTrigger>
            <TabsTrigger value="kargoda">Kargoda</TabsTrigger>
            <TabsTrigger value="iade">İade</TabsTrigger>
          </TabsList>
        </PageToolbar>
        <TabsContent value="acik">
          <PageSection aria-labelledby="today">
            <PageSectionHeader>
              <PageSectionTitle id="today">Bugün</PageSectionTitle>
              <Button variant="ghost" size="sm" className="ml-auto">
                Tümünü gör
              </Button>
            </PageSectionHeader>
            <p className="text-body-md text-on-surface-subtle">12 sipariş, toplam ₺4.820,50.</p>
          </PageSection>
          <PageSection aria-labelledby="new">
            <PageSectionTitle id="new" variant="label">
              Hızlı işlemler
            </PageSectionTitle>
            <p className="text-body-md text-on-surface-subtle">Çağla'nın iade talebi onay bekliyor.</p>
          </PageSection>
        </TabsContent>
        <TabsContent value="kargoda">
          <p className="mt-7 text-body-md text-on-surface-subtle">5 sipariş kargoda.</p>
        </TabsContent>
        <TabsContent value="iade">
          <p className="mt-7 text-body-md text-on-surface-subtle">Bir iade talebi var.</p>
        </TabsContent>
      </Tabs>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("heading", { level: 1, name: "Siparişler" });
    await expect(getComputedStyle(title).fontSize).toBe("24px");
    await expect(canvas.getByRole("heading", { level: 2, name: "Bugün" })).toBeVisible();
    // kit-allow: DOM query selector, not a class
    const page = canvasElement.querySelector('[data-slot="page"]')!;
    await expect(page.getBoundingClientRect().width).toBeLessThanOrEqual(1008);
  },
};
