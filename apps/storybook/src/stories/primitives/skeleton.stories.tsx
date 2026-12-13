import type { Meta } from "@storybook/react-vite";
import { overview, story } from "../cases";

export default { title: "Primitives/Skeleton" } satisfies Meta;

export const Overview = overview("skeleton");
export const Lines = story("skeleton", "Lines");
export const Card = story("skeleton", "Card");
