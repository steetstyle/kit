import { SignIn } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Screens/Sign in", parameters: { layout: "fullscreen", bleed: true } } satisfies Meta;
export default meta;

export const Overview: StoryObj = { render: () => <SignIn /> };
