import { Button, Icon, Item, ItemActions, ItemContent, ItemDescription, ItemTitle, Page, PageHeader, PageSection, PageSectionTitle, PageTitle, Text } from "@kit/ui-native";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react-native";
import { ScrollView, View } from "react-native";
import { CATALOG, caseLabel, caseNames, componentsIn, GROUPS, type SharedIds } from "../../shared/catalog";
import { A2UI_CASES, type A2uiCase } from "../../shared/a2ui-demo";
import { SCREENS, type AssistantCase } from "../../shared/screens";
import { NATIVE_CASES } from "./index";

export interface CatalogIndexProps {
  onOpen: (id: SharedIds) => void;
  /** Opens the assistant screen, on a case or (none) on its Overview. Without it the Screens section is left out. */
  onOpenScreen?: (caseName?: AssistantCase) => void;
  /** Opens the A2UI gallery (the Kit catalog for agents), on a case or its Overview. Without it the section is left out. */
  onOpenA2ui?: (caseName?: A2uiCase) => void;
}

/** The same groups and components as the Storybook sidebar, then the screens; web-only ones are left out. */
export function CatalogIndex({ onOpen, onOpenScreen, onOpenA2ui }: CatalogIndexProps) {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Bileşenler</PageTitle>
      </PageHeader>
      {GROUPS.map((group) => {
        const ids = componentsIn(group, "native") as SharedIds[];
        if (!ids.length) return null;
        return (
          <PageSection key={group}>
            <PageSectionTitle variant="label">{group}</PageSectionTitle>
            <View className="gap-1">
              {ids.map((id) => (
                <Item key={id} variant="outline" onPress={() => onOpen(id)} aria-label={CATALOG[id].title}>
                  <ItemContent>
                    <ItemTitle>{CATALOG[id].title}</ItemTitle>
                    <ItemDescription>{caseNames(id, "native").map(caseLabel).join(" · ")}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Icon as={ChevronRightIcon} className="text-on-surface-subtle" />
                  </ItemActions>
                </Item>
              ))}
            </View>
          </PageSection>
        );
      })}
      {onOpenScreen ? (
        <PageSection>
          <PageSectionTitle variant="label">Screens</PageSectionTitle>
          <Item variant="outline" onPress={() => onOpenScreen()} aria-label={SCREENS.assistant.title}>
            <ItemContent>
              <ItemTitle>{SCREENS.assistant.title}</ItemTitle>
              <ItemDescription>Overview: kenar çubuğundan bütün sayfalar</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Icon as={ChevronRightIcon} className="text-on-surface-subtle" />
            </ItemActions>
          </Item>
          <View role="group" aria-label={`${SCREENS.assistant.title} durumları`} className="flex-row flex-wrap gap-2">
            {SCREENS.assistant.cases.map((c) => (
              <Button key={c} variant="outline" size="sm" onPress={() => onOpenScreen(c)}>
                <Text>{caseLabel(c)}</Text>
              </Button>
            ))}
          </View>
        </PageSection>
      ) : null}
      {onOpenA2ui ? (
        <PageSection>
          <PageSectionTitle variant="label">Agent UI</PageSectionTitle>
          <Item variant="outline" onPress={() => onOpenA2ui()} aria-label="A2UI">
            <ItemContent>
              <ItemTitle>A2UI</ItemTitle>
              <ItemDescription>Ajanın kullanabildiği temeller, bileşenler ve kalıplar</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Icon as={ChevronRightIcon} className="text-on-surface-subtle" />
            </ItemActions>
          </Item>
          <View role="group" aria-label="A2UI durumları" className="flex-row flex-wrap gap-2">
            {A2UI_CASES.map((c) => (
              <Button key={c} variant="outline" size="sm" onPress={() => onOpenA2ui(c)}>
                <Text>{c}</Text>
              </Button>
            ))}
          </View>
        </PageSection>
      ) : null}
    </Page>
  );
}

export interface CatalogComponentProps {
  id: SharedIds;
  /** A case name; empty shows the Overview (every case). */
  caseName?: string;
  onCase: (name: string | undefined) => void;
  onBack: () => void;
}

/** Overview stacks every case under its name; a chip opens one case on its own. */
export function CatalogComponent({ id, caseName, onCase, onBack }: CatalogComponentProps) {
  const cases = NATIVE_CASES[id];
  const names = caseNames(id, "native");
  const current = caseName && names.includes(caseName) ? caseName : undefined;
  const shown = current ? [current] : names;
  return (
    <Page>
      <PageHeader>
        <Button variant="ghost" size="icon-sm" aria-label="Bileşenler" onPress={onBack}>
          <Icon as={ChevronLeftIcon} />
        </Button>
        <PageTitle>{CATALOG[id].title}</PageTitle>
      </PageHeader>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3 -mx-6" contentContainerClassName="gap-2 px-6">
        {[undefined, ...names].map((n) => (
          <Button key={n ?? "overview"} size="sm" variant={n === current ? "primary" : "outline"} onPress={() => onCase(n)} aria-selected={n === current}>
            <Text>{n ? caseLabel(n) : "Overview"}</Text>
          </Button>
        ))}
      </ScrollView>
      {shown.map((n) => {
        const Case = cases[n];
        return (
          <PageSection key={n}>
            <PageSectionTitle variant="label">{caseLabel(n)}</PageSectionTitle>
            <Case />
          </PageSection>
        );
      })}
    </Page>
  );
}
