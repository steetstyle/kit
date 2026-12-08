"use client";

import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Field, Input, Label, Separator } from "@kit/ui";

/** A sign-in pattern: one primary action, labels above fields, errors under them. */
export function SignIn({ onSubmit }: { onSubmit?: (data: FormData) => void }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface-2 p-4">
      <Card className="w-full max-w-dialog-sm">
        <CardHeader>
          <CardTitle>Giriş yap</CardTitle>
          <CardDescription>Hesabınıza e-posta ve şifrenizle girin.</CardDescription>
        </CardHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit?.(new FormData(e.currentTarget));
          }}
        >
          <CardContent className="flex flex-col gap-stack-form">
            <Field label="E-posta">
              <Input name="email" type="email" autoComplete="email" required />
            </Field>
            <Field label="Şifre">
              <Input name="password" type="password" autoComplete="current-password" required />
            </Field>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox id="remember" name="remember" />
                <Label htmlFor="remember">Beni hatırla</Label>
              </div>
              <Button variant="link" type="button">Şifremi unuttum</Button>
            </div>
          </CardContent>
          <CardFooter className="mt-stack-form flex-col items-stretch">
            <Button type="submit">Giriş yap</Button>
            <Separator className="my-2" />
            <Button variant="outline" type="button">Kayıt ol</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
