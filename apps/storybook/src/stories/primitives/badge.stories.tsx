import type { Meta } from "@storybook/react-vite";
import { overview, story } from "../cases";

export default { title: "Primitives/Badge" } satisfies Meta;

export const Overview = overview("badge");
export const Soft = story("badge", "Soft");
export const Solid = story("badge", "Solid");
export const Outline = story("badge", "Outline");
