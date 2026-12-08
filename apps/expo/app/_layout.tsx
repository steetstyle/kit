import "@kit/tokens/native/global.css";
import { ThemeProvider, useTheme } from "@kit/ui-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

function ThemedStatusBar() {
  const { resolvedMode } = useTheme();
  return <StatusBar style={resolvedMode === "dark" ? "light" : "dark"} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* Persist the choice with onChange (AsyncStorage, MMKV …) if the app needs it. */}
      <ThemeProvider defaultTheme="electric" defaultMode="system" defaultDensity="touch">
        <ThemedStatusBar />
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
