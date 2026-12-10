import { Text, cn, focusRing } from "@kit/ui-native";
import { Pressable, View } from "react-native";
import type { Artifact } from "../../shared/assistant-demo";

/** An artifact as a thumbnail card: a miniature of the document, then its title and date. */
export function ArtifactCard({ artifact, className }: { artifact: Artifact; className?: string }) {
  return (
    <Pressable role="button" aria-label={artifact.title} className={cn("gap-2 rounded-xl", focusRing, className)}>
      <View style={{ aspectRatio: 4 / 3 }} className="w-full justify-end overflow-hidden rounded-xl bg-surface-3 px-5 pt-5">
        <View className="h-full w-full gap-1.5 rounded-t-md bg-surface-popover p-4 shadow-raised">
          <Text className="font-heading text-body-lg">{artifact.preview[0]}</Text>
          {artifact.preview.slice(1).map((line) => (
            <Text key={line} className="text-caption text-on-surface-subtle">
              {line}
            </Text>
          ))}
        </View>
      </View>
      <View className="px-1">
        <Text numberOfLines={1}>{artifact.title}</Text>
        <Text className="text-caption text-on-surface-subtle">{artifact.date}</Text>
      </View>
    </Pressable>
  );
}
