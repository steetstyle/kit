import { CatalogComponent, NATIVE_CASES, type SharedIds } from "@kit/examples/native";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text } from "@kit/ui-native";
import { View } from "react-native";

export default function CatalogEntry() {
  const { id, case: caseName } = useLocalSearchParams<{ id: string; case?: string }>();
  const back = () => (router.canGoBack() ? router.back() : router.replace("/catalog" as Href));
  if (!(id in NATIVE_CASES))
    return (
      <SafeAreaView className="flex-1 bg-surface-1" edges={["top"]}>
        <View className="items-start gap-3 p-6">
          <Text variant="h2">Bileşen bulunamadı</Text>
          <Text className="text-on-surface-subtle">"{id}" katalogda yok.</Text>
          <Button variant="outline" onPress={back}>
            <Text>Bileşenlere dön</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  return (
    <SafeAreaView className="flex-1 bg-surface-1" edges={["top"]}>
      <CatalogComponent
        id={id as SharedIds}
        caseName={caseName}
        onCase={(c) => router.setParams({ case: c ?? "" })}
        onBack={back}
      />
    </SafeAreaView>
  );
}
