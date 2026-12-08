import { Showcase, SignIn } from "@kit/examples/web";
import { ThemeProvider, Toaster, TooltipProvider } from "@kit/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const page = window.location.pathname === "/sign-in" ? <SignIn /> : <Showcase />;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="electric" defaultMode="system">
      <TooltipProvider>
        {page}
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>,
);
