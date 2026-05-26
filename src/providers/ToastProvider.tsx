"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/context/ThemeContext";

export function ToastProvider() {
  const { theme } = useTheme();

  return (
    <Toaster
      position="top-right"
      theme={theme}
      closeButton
      richColors
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  );
}
