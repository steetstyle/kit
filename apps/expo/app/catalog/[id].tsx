import { CatalogComponent, NATIVE_CASES, type SharedIds } from "@kit/examples/native";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@kit/ui-native";

export default function CatalogEntry() {
  const { id, case: caseName } = useLocalSearchParams<{ id: string; case?: string }>();
  if (!(id in NATIVE_CASES)) return <Text>Bulunamadı: {id}</Text>;
  return (
    <SafeAreaView className="flex-1 bg-surface-1" edges={["top"]}>
      <CatalogComponent
        id={id as SharedIds}
        caseName={caseName}
        onCase={(c) => router.setParams({ case: c ?? "" })}
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/catalog" as Href))}
      />
    </SafeAreaView>
  );
}
