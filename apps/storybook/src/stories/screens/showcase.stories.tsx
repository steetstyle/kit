import { Showcase, SignIn } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Screens/Showcase", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;

export const AllComponents: StoryObj = { render: () => <Showcase /> };
export const SignInScreen: StoryObj = { name: "Sign in", render: () => <SignIn /> };
