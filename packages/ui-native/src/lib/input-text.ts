import { Platform, type TextStyle } from "react-native";
import { useFontFamily } from "./fonts";

/**
 * Style for a single-line TextInput: the theme font, and no line height on iOS, which draws the text
 * at the bottom of the line box instead of centring it.
 */
export function useInputTextStyle(multiline?: boolean): TextStyle | null {
  const fontFamily = useFontFamily("sans");
  if (!fontFamily && (Platform.OS !== "ios" || multiline)) return null;
  return { ...(fontFamily ? { fontFamily } : {}), ...(Platform.OS === "ios" && !multiline ? { lineHeight: undefined } : {}) };
}
