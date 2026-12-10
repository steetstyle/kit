import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Navigation menu" } satisfies Meta;
export default meta;

export const NavigationMenuStory: StoryObj = {
  name: "Navigation menu",
  render: () => (
    <div className="h-64">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Ürünler</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 gap-1">
                <li>
                  <NavigationMenuLink href="#kahve">
                    <span className="text-label font-medium">Çekirdek kahve</span>
                    <span className="text-caption text-on-surface-subtle">Taze kavrulmuş, 250 g paketler.</span>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#cay">
                    <span className="text-label font-medium">Rize çayı</span>
                    <span className="text-caption text-on-surface-subtle">Filiz çay, 500 g.</span>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#hakkimizda" className={navigationMenuTriggerStyle()}>
              Hakkımızda
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Ürünler" }));
    await waitFor(async () => expect(await screen.findByRole("link", { name: /Rize çayı/ })).toBeVisible());
    // Radix leaves focus guards that axe flags while the panel is open.
    await userEvent.keyboard("{Escape}");
  },
};
