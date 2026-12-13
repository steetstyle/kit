import type { Meta } from "@storybook/react-vite";
import { overview, story } from "../cases";

export default { title: "Primitives/Aspect ratio" } satisfies Meta;

export const Overview = overview("aspect-ratio");
export const Wide = story("aspect-ratio", "Wide");
export const Square = story("aspect-ratio", "Square");
