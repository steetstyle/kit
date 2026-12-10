import { Button, ChatComposerBar, ChatEmpty, PageSection, PageSectionHeader, PageSectionTitle } from "@kit/ui";
import { ChevronDownIcon, SparkleIcon } from "lucide-react";
import type * as React from "react";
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
    <ChatEmpty icon={<SparkleIcon className="fill-current" />} title={greeting} className="pb-24">
      {composer}
      <ChatComposerBar>
        <Button variant="ghost" size="sm">
          Proje
          <ChevronDownIcon />
        </Button>
        <div className="ml-auto flex items-center">
          <ModelPicker size="sm" />
          <Button variant="ghost" size="sm">
            Otomatik
          </Button>
        </div>
      </ChatComposerBar>
      <PageSection className="mt-12 w-full px-2" aria-labelledby="home-artifacts">
        <PageSectionHeader>
          <PageSectionTitle id="home-artifacts" variant="label">
            Son çıktılar
          </PageSectionTitle>
          <Button variant="ghost" size="xs" className="ml-auto text-caption text-on-surface-subtle" onClick={onShowArtifacts}>
            Tümünü gör
          </Button>
        </PageSectionHeader>
        <div className="grid grid-cols-3 gap-4">
          {ARTIFACTS.slice(0, 3).map((a) => (
            <ArtifactCard key={a.id} artifact={a} />
          ))}
        </div>
      </PageSection>
    </ChatEmpty>
  );
}
