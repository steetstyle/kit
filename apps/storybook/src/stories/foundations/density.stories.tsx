import { tokens } from "@kit/tokens";
import { Button, Checkbox, Input, Switch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Foundations/Density" } satisfies Meta;
export default meta;

/** The same controls in every density; data-density on a container is fine when no portal is involved. */
export const SideBySide: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="grid gap-6 lg:grid-cols-3">
      {Object.keys(tokens.density).map((d) => (
        <div key={d} data-density={d} className="flex flex-col gap-3 rounded-lg border border-line p-4">
          <h2 className="text-heading-sm text-on-surface">{d}</h2>
          <div className="flex gap-2">
            <Button size="sm">Küçük</Button>
            <Button>Orta</Button>
            <Button size="lg">Büyük</Button>
          </div>
          <Input aria-label={`${d} input`} placeholder="Arama" />
          <div className="flex items-center gap-3">
            <Checkbox aria-label={`${d} checkbox`} defaultChecked />
            <Switch aria-label={`${d} switch`} defaultChecked />
          </div>
          <Table>
            <TableHeader>
              <TableRow><TableHead>Ürün</TableHead><TableHead>Adet</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              <TableRow><TableCell>Kalem</TableCell><TableCell>12</TableCell></TableRow>
              <TableRow><TableCell>Defter</TableCell><TableCell>4</TableCell></TableRow>
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  ),
};
