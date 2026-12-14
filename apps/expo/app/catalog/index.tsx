import { CatalogIndex } from "@kit/examples/native";
import { router, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Catalog() {
  return (
    <SafeAreaView className="flex-1 bg-surface-1" edges={["top"]}>
      <CatalogIndex
        onOpen={(id) => router.push(`/catalog/${id}` as Href)}
        onOpenScreen={(c) => router.push((c ? `/chat?case=${c}&instant=1` : "/chat?instant=1") as Href)}
        onOpenA2ui={(c) => router.push((c ? `/a2ui?case=${c}` : "/a2ui") as Href)}
      />
    </SafeAreaView>
  );
}
