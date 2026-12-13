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
  Icon,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@kit/ui-native";
import { ArrowDownUpIcon, ChevronDownIcon, ChevronsUpDownIcon, SearchIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";
import { FAQ, FAQ_PAYMENT, SCROLL_CITIES } from "../../shared/layout-demo";

const row = "rounded-md border border-line px-4 py-2";

function Faq({ multiple }: { multiple?: boolean }) {
  const items = (multiple ? FAQ_PAYMENT : FAQ).map((f) => (
    <AccordionItem key={f.value} value={f.value} disabled={"disabled" in f}>
      <AccordionTrigger>
        <Text>{f.q}</Text>
      </AccordionTrigger>
      <AccordionContent>
        <Text>{f.a}</Text>
      </AccordionContent>
    </AccordionItem>
  ));
  return multiple ? (
    <Accordion type="multiple" defaultValue={["kart", "kapida"]}>
      {items}
    </Accordion>
  ) : (
    <Accordion type="single" collapsible defaultValue="kargo">
      {items}
    </Accordion>
  );
}

function Basket() {
  const [open, setOpen] = React.useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="gap-2">
      <View className="flex-row items-center justify-between gap-4">
        <Text variant="label">3 ürün sepette</Text>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Ürünleri göster">
            <Icon as={ChevronsUpDownIcon} />
          </Button>
        </CollapsibleTrigger>
      </View>
      <View className={row}>
        <Text>Çay demliği</Text>
      </View>
      <CollapsibleContent className="gap-2">
        <View className={row}>
          <Text>Türk kahvesi fincanı</Text>
        </View>
        <View className={row}>
          <Text>Lokum kutusu</Text>
        </View>
      </CollapsibleContent>
    </Collapsible>
  );
}

function OrdersPage() {
  const [tab, setTab] = React.useState("acik");
  return (
    <View className="overflow-hidden rounded-md border border-line">
      <Page scrollEnabled={false}>
        <PageHeader>
          <PageTitle>Siparişler</PageTitle>
          <PageActions>
            <Button variant="ghost" size="icon-sm" aria-label="Siparişlerde ara">
              <Icon as={SearchIcon} />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Sırala">
              <Icon as={ArrowDownUpIcon} />
            </Button>
          </PageActions>
        </PageHeader>
        <Tabs value={tab} onValueChange={setTab}>
          <PageToolbar>
            <TabsList variant="line">
              <TabsTrigger value="acik">
                <Text>Açık</Text>
              </TabsTrigger>
              <TabsTrigger value="kargoda">
                <Text>Kargoda</Text>
              </TabsTrigger>
            </TabsList>
          </PageToolbar>
          <TabsContent value="acik">
            <PageSection>
              <PageSectionHeader>
                <PageSectionTitle>Bugün</PageSectionTitle>
              </PageSectionHeader>
              <Text className="text-on-surface-subtle">12 sipariş, toplam ₺4.820,50.</Text>
            </PageSection>
          </TabsContent>
          <TabsContent value="kargoda">
            <Text className="mt-7 text-on-surface-subtle">5 sipariş kargoda.</Text>
          </TabsContent>
        </Tabs>
      </Page>
    </View>
  );
}

const pane = "flex-1 items-center justify-center";

export const accordion: NativeCases<"accordion"> = {
  Single: () => <Faq />,
  Multiple: () => <Faq multiple />,
};

export const collapsible: NativeCases<"collapsible"> = {
  Basic: () => <Basket />,
};

export const resizable: NativeCases<"resizable"> = {
  Split: () => (
    <ResizablePanelGroup orientation="horizontal" className="h-40 rounded-md border border-line">
      <ResizablePanel defaultSize={30} minSize={15}>
        <View className={pane}>
          <Text>Liste</Text>
        </View>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Liste genişliği" />
      <ResizablePanel defaultSize={70}>
        <View className={pane}>
          <Text>Ayrıntı</Text>
        </View>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
  Nested: () => (
    <ResizablePanelGroup orientation="horizontal" className="h-56 rounded-md border border-line">
      <ResizablePanel defaultSize={30}>
        <View className={pane}>
          <Text>Klasörler</Text>
        </View>
      </ResizablePanel>
      <ResizableHandle aria-label="Klasör genişliği" />
      <ResizablePanel defaultSize={70}>
        <ResizablePanelGroup orientation="vertical" className="flex-1">
          <ResizablePanel defaultSize={60}>
            <View className={pane}>
              <Text>Belge</Text>
            </View>
          </ResizablePanel>
          <ResizableHandle aria-label="Not yüksekliği" />
          <ResizablePanel defaultSize={40}>
            <View className={pane}>
              <Text>Notlar</Text>
            </View>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
};

export const scrollArea: NativeCases<"scroll-area"> = {
  Vertical: () => (
    <ScrollArea className="h-64 w-48 rounded-md border border-line" contentContainerClassName="p-4" nestedScrollEnabled>
      {SCROLL_CITIES.map((c) => (
        <View key={c} className="border-b border-line py-2">
          <Text>{c}</Text>
        </View>
      ))}
    </ScrollArea>
  ),
  Horizontal: () => (
    <ScrollArea horizontal className="rounded-md border border-line" contentContainerClassName="gap-3 p-4">
      {SCROLL_CITIES.map((c) => (
        <View key={c} className="rounded-md bg-surface-3 px-3 py-2">
          <Text variant="label">{c}</Text>
        </View>
      ))}
    </ScrollArea>
  ),
};

export const page: NativeCases<"page"> = {
  Layout: () => <OrdersPage />,
};

export const buttonGroup: NativeCases<"button-group"> = {
  Actions: () => (
    <ButtonGroup aria-label="Sipariş işlemleri">
      <Button variant="outline">
        <Text>Arşivle</Text>
      </Button>
      <Button variant="outline">
        <Text>Yazdır</Text>
      </Button>
      <Button variant="outline" size="icon" aria-label="Diğer işlemler">
        <Icon as={ChevronDownIcon} />
      </Button>
    </ButtonGroup>
  ),
  Vertical: () => (
    <ButtonGroup orientation="vertical" aria-label="Yakınlaştırma" className="self-start">
      <Button variant="outline">
        <Text>Yakınlaştır</Text>
      </Button>
      <Button variant="outline">
        <Text>Uzaklaştır</Text>
      </Button>
    </ButtonGroup>
  ),
};
