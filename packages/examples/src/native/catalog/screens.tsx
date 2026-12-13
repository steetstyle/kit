import { Button, Icon, Item, ItemActions, ItemContent, ItemDescription, ItemTitle, Page, PageHeader, PageSection, PageSectionTitle, PageTitle, Text } from "@kit/ui-native";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react-native";
import { ScrollView, View } from "react-native";
import { CATALOG, caseLabel, caseNames, componentsIn, GROUPS, type SharedIds } from "../../shared/catalog";
import { NATIVE_CASES } from "./index";

/** The same groups and components as the Storybook sidebar; web-only components are left out. */
export function CatalogIndex({ onOpen }: { onOpen: (id: SharedIds) => void }) {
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
