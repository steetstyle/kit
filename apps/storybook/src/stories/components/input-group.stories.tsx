import { Button, Field, InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon, SearchIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Input group" } satisfies Meta;
export default meta;

export const InputGroupStory: StoryObj = {
  name: "Input group",
  render: () => (
    <div className="flex max-w-sm flex-col gap-stack-form">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput placeholder="Sipariş ara…" aria-label="Sipariş ara" />
      </InputGroup>
      <Field label="Web adresi">
        <InputGroup>
          <InputGroupText>https://</InputGroupText>
          <InputGroupInput defaultValue="çiçekçi" />
          <InputGroupText>.com.tr</InputGroupText>
        </InputGroup>
      </Field>
      <InputGroup>
        <InputGroupText>₺</InputGroupText>
        <InputGroupInput inputMode="decimal" defaultValue="1.240,00" aria-label="Tutar" aria-invalid />
      </InputGroup>
      <InputGroup>
        <InputGroupInput readOnly defaultValue="KUPON-ÇĞİ24" aria-label="Kupon kodu" />
        <InputGroupAddon>
          <Button variant="ghost" size="icon-sm" aria-label="Kopyala">
            <CopyIcon />
          </Button>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput disabled defaultValue="Değiştirilemez" aria-label="Pasif alan" />
      </InputGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const search = within(canvasElement).getByRole("textbox", {
      name: "Sipariş ara",
    });
    await userEvent.type(search, "Şule");
    await expect(search).toHaveValue("Şule");
    // Field reaches the input inside the group through InputGroup.
    await expect(within(canvasElement).getByRole("textbox", { name: "Web adresi" })).toHaveValue("çiçekçi");
  },
};
