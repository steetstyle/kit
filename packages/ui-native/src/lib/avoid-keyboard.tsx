import * as React from "react";
import { KeyboardAvoidingView, Platform } from "react-native";

/**
 * Lifts a modal panel above the on-screen keyboard on iOS, so fields and buttons stay visible.
 * It fills the overlay and passes taps on empty space through, so tapping outside still closes the modal.
 */
export function AvoidKeyboard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  if (Platform.OS === "web") return <>{children}</>;
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      pointerEvents="box-none"
      style={{ flex: 1, alignSelf: "stretch", alignItems: "center", justifyContent: "center" }}
    >
      {children}
    </KeyboardAvoidingView>
  );
}
