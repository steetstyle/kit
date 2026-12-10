import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Icon, Text } from "@kit/ui-native";
import { CheckIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { MODELS } from "../../shared/chat-demo";

/** "Derin 5.5 Orta" under the composer: `sm` on the new-chat screen, `xs` in a thread. */
export function ModelPicker({ size }: { size: "xs" | "sm" }) {
  const [model, setModel] = React.useState(MODELS[0]!);
  const text = size === "xs" ? "text-footnote" : undefined;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={size}>
          <Text className={text}>{model.label}</Text>
          <Text className={`${text ?? ""} text-on-surface-subtle`}>Orta</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onPress={() => setModel(m)}>
            <View className="flex-1">
              <Text>{m.label}</Text>
              <Text className="text-caption text-on-surface-subtle">{m.description}</Text>
            </View>
            {m.id === model.id ? <Icon as={CheckIcon} className="text-on-surface-brand" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
