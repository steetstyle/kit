import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  ButtonGroup,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Page,
  PageActions,
  PageHeader,
  PageSection,
  PageSectionHeader,
  PageSectionTitle,
  PageTitle,
  PageToolbar,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  ScrollBar,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kit/ui";
import { ArrowDownUpIcon, ChevronDownIcon, ChevronsUpDownIcon, SearchIcon } from "lucide-react";
import type { WebCaseSet } from "../../shared/catalog";
import { FAQ, FAQ_PAYMENT, SCROLL_CITIES } from "../../shared/layout-demo";

const row = "rounded-md border border-line px-4 py-2 text-body-md text-on-surface";

function Faq({ multiple }: { multiple?: boolean }) {
  const items = (multiple ? FAQ_PAYMENT : FAQ).map((f) => (
    <AccordionItem key={f.value} value={f.value} disabled={"disabled" in f}>
      <AccordionTrigger>{f.q}</AccordionTrigger>
      <AccordionContent>{f.a}</AccordionContent>
    </AccordionItem>
  ));
  return multiple ? (
    <Accordion type="multiple" defaultValue={["kart", "kapida"]} className="max-w-lg">
      {items}
    </Accordion>
  ) : (
    <Accordion type="single" collapsible defaultValue="kargo" className="max-w-lg">
      {items}
    </Accordion>
  );
}

export const accordion: WebCaseSet<"accordion"> = {
  Single: () => <Faq />,
  Multiple: () => <Faq multiple />,
};

export const collapsible: WebCaseSet<"collapsible"> = {
  Basic: () => (
    <Collapsible className="flex max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span className="text-label text-on-surface">3 ürün sepette</span>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Ürünleri göster">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className={row}>Çay demliği</div>
      <CollapsibleContent className="flex flex-col gap-2">
        <div className={row}>Türk kahvesi fincanı</div>
        <div className={row}>Lokum kutusu</div>
      </CollapsibleContent>
    </Collapsible>
  ),
};

export const resizable: WebCaseSet<"resizable"> = {
  Split: () => (
    <ResizablePanelGroup orientation="horizontal" className="h-40 max-w-xl rounded-md border border-line">
      <ResizablePanel defaultSize={30} minSize={15}>
        <div className="flex h-full items-center justify-center text-body-md">Liste</div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Liste genişliği" />
      <ResizablePanel defaultSize={70}>
        <div className="flex h-full items-center justify-center text-body-md">Ayrıntı</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
  Nested: () => (
    <ResizablePanelGroup orientation="horizontal" className="h-56 max-w-xl rounded-md border border-line">
      <ResizablePanel defaultSize={30}>
        <div className="flex h-full items-center justify-center text-body-md">Klasörler</div>
      </ResizablePanel>
      <ResizableHandle aria-label="Klasör genişliği" />
      <ResizablePanel defaultSize={70}>
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize={60}>
            <div className="flex h-full items-center justify-center text-body-md">Belge</div>
          </ResizablePanel>
          <ResizableHandle aria-label="Not yüksekliği" />
          <ResizablePanel defaultSize={40}>
            <div className="flex h-full items-center justify-center text-body-md">Notlar</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const scrollArea: WebCaseSet<"scroll-area"> = {
  Vertical: () => (
    <ScrollArea className="h-64 w-48 rounded-md border border-line" aria-label="Şehirler">
      <div className="flex flex-col p-4">
        {SCROLL_CITIES.map((c) => (
          <div key={c} className="border-b border-line py-2 text-body-md text-on-surface last:border-b-0">
            {c}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
  Horizontal: () => (
    <ScrollArea className="w-96 rounded-md border border-line whitespace-nowrap">
      <div className="flex gap-3 p-4">
        {SCROLL_CITIES.map((c) => (
          <div key={c} className="shrink-0 rounded-md bg-surface-3 px-3 py-2 text-label text-on-surface">
            {c}
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};

export const page: WebCaseSet<"page"> = {
  Layout: () => (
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
        </TabsContent>
        <TabsContent value="kargoda">
          <p className="mt-7 text-body-md text-on-surface-subtle">5 sipariş kargoda.</p>
        </TabsContent>
      </Tabs>
    </Page>
  ),
};

export const buttonGroup: WebCaseSet<"button-group"> = {
  Actions: () => (
    <ButtonGroup aria-label="Sipariş işlemleri">
      <Button variant="outline">Arşivle</Button>
      <Button variant="outline">Yazdır</Button>
      <Button variant="outline" size="icon" aria-label="Diğer işlemler">
        <ChevronDownIcon />
      </Button>
    </ButtonGroup>
  ),
  Vertical: () => (
    <ButtonGroup orientation="vertical" aria-label="Yakınlaştırma">
      <Button variant="outline">Yakınlaştır</Button>
      <Button variant="outline">Uzaklaştır</Button>
    </ButtonGroup>
  ),
};
