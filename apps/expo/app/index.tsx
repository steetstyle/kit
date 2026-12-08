import { Showcase } from "@kit/examples/native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView className="flex-1 bg-surface-2" edges={["top"]}>
      <Showcase />
    </SafeAreaView>
  );
}
