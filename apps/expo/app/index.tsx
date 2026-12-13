import { Showcase } from "@kit/examples/native";
import { Button, Text } from "@kit/ui-native";
import { Link, type Href } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView className="flex-1 bg-surface-2" edges={["top"]}>
      <View className="flex-row justify-end gap-2 px-4 pt-2">
        <Link href={"/catalog" as Href} asChild>
          <Button variant="outline" size="sm">
            <Text>Bileşenler</Text>
          </Button>
        </Link>
        <Link href={"/chat" as Href} asChild>
          <Button variant="outline" size="sm">
            <Text>Chat örneği</Text>
          </Button>
        </Link>
      </View>
      <Showcase />
    </SafeAreaView>
  );
}
