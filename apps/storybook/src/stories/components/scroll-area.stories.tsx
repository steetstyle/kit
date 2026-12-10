import { ScrollArea, ScrollBar } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Scroll area" } satisfies Meta;
export default meta;

const CITIES = [
  "Adana",
  "Ankara",
  "Antalya",
  "Bursa",
  "Çanakkale",
  "Çorum",
  "Diyarbakır",
  "Edirne",
  "Erzurum",
  "Eskişehir",
  "Gaziantep",
  "Iğdır",
  "Isparta",
  "İstanbul",
  "İzmir",
  "Kars",
  "Muğla",
  "Şanlıurfa",
  "Şırnak",
  "Uşak",
];

export const ScrollAreaStory: StoryObj = {
  name: "Scroll area",
  render: () => (
    <div className="flex flex-col gap-4">
      <ScrollArea className="h-64 w-48 rounded-md border border-line">
        <div className="flex flex-col p-4">
          {CITIES.map((c) => (
            <div key={c} className="border-b border-line py-2 text-body-md text-on-surface last:border-b-0">
              {c}
            </div>
          ))}
        </div>
      </ScrollArea>
      <ScrollArea className="w-96 rounded-md border border-line whitespace-nowrap">
        <div className="flex gap-3 p-4">
          {CITIES.map((c) => (
            <div key={c} className="shrink-0 rounded-md bg-surface-3 px-3 py-2 text-label text-on-surface">
              {c}
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  ),
};
