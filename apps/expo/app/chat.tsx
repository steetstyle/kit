import { AssistantApp, type AssistantPage } from "@kit/examples/native";
import { useTheme } from "@kit/ui-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

/** /chat — the assistant chat in the "reading" theme. ?history=1 opens a finished conversation, ?instant=1 skips streaming, ?page=explore opens a sidebar page. */
export default function Chat() {
  const { history, instant, page } = useLocalSearchParams<{ history?: string; instant?: string; page?: AssistantPage }>();
  const { theme, setTheme } = useTheme();
  React.useEffect(() => {
    const previous = theme;
    setTheme("reading");
    return () => setTheme(previous);
    // Only on enter / leave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <SafeAreaView className="flex-1 bg-surface-2" edges={["top", "bottom"]}>
      <AssistantApp history={history === "1"} instant={instant === "1"} initialPage={page} />
    </SafeAreaView>
  );
}
