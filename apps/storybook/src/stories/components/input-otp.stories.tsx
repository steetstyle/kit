import { Field, InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, REGEXP_ONLY_DIGITS } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Input OTP" } satisfies Meta;
export default meta;

export const InputOTPStory: StoryObj = {
  name: "Input OTP",
  render: () => (
    <div className="flex flex-col gap-stack-form">
      <Field label="Doğrulama kodu" description="SMS ile gelen 6 haneli kod.">
        <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </Field>
      <Field label="Hatalı kod" error="Kod yanlış, tekrar deneyin.">
        <InputOTP maxLength={4} value="1234" onChange={() => {}} aria-invalid>
          <InputOTPGroup>
            {[0, 1, 2, 3].map((i) => (
              <InputOTPSlot key={i} index={i} aria-invalid />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </Field>
      <InputOTP maxLength={4} disabled aria-label="Pasif kod">
        <InputOTPGroup>
          {[0, 1, 2, 3].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getAllByRole("textbox")[0];
    await userEvent.type(input, "12ab34");
    await expect(input).toHaveValue("1234");
  },
};
