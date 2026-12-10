import { Button, ChatComposerBar, ChatEmpty, Icon, PageSection, PageSectionHeader, PageSectionTitle, Text } from "@kit/ui-native";
import { ChevronDownIcon, SparkleIcon } from "lucide-react-native";
import type * as React from "react";
import { View } from "react-native";
import { ARTIFACTS } from "../../shared/assistant-demo";
import { ArtifactCard } from "./artifact-card";
import { ModelPicker } from "./model-picker";

export interface HomeProps {
  greeting: string;
  composer: React.ReactNode;
  onShowArtifacts: () => void;
}

/** The new-chat screen: greeting, the stacked composer and its bar, and the latest artifacts under it. */
export function Home({ greeting, composer, onShowArtifacts }: HomeProps) {
  return (
    <ChatEmpty icon={<Icon as={SparkleIcon} className="size-8 fill-current text-on-surface-mark" />} title={greeting} className="pb-24">
      {composer}
      <ChatComposerBar>
        <Button variant="ghost" size="sm">
          <Text>Proje</Text>
          <Icon as={ChevronDownIcon} />
        </Button>
        <View className="ml-auto flex-row items-center">
          <ModelPicker size="sm" />
          <Button variant="ghost" size="sm">
            <Text>Otomatik</Text>
          </Button>
        </View>
      </ChatComposerBar>
      <PageSection className="mt-12 px-2">
        <PageSectionHeader>
          <PageSectionTitle variant="label">Son çıktılar</PageSectionTitle>
          <Button variant="ghost" size="xs" className="ml-auto" onPress={onShowArtifacts}>
            <Text className="text-caption text-on-surface-subtle">Tümünü gör</Text>
          </Button>
        </PageSectionHeader>
        <View className="flex-row gap-4">
          {ARTIFACTS.slice(0, 3).map((a) => (
            <ArtifactCard key={a.id} artifact={a} className="flex-1" />
          ))}
        </View>
      </PageSection>
    </ChatEmpty>
  );
}
