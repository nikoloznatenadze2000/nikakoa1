import "./globals.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { AppSetup } from "@/components/install/app-setup";
import { ToastProvider } from "@/components/ui/toast";

const firaGo = localFont({
  variable: "--font-firago",
  display: "swap",
  src: [
    { path: "../fonts/FiraGO-Regular.woff2", weight: "400" },
    { path: "../fonts/FiraGO-Medium.woff2", weight: "500" },
    { path: "../fonts/FiraGO-SemiBold.woff2", weight: "600" },
    { path: "../fonts/FiraGO-Bold.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: { default: "LinguaPro", template: "%s | LinguaPro" },
  description: "ისწავლე ინგლისური ქართულად, A1-დან C2-მდე.",
  appleWebApp: { capable: true, title: "LinguaPro", statusBarStyle: "default" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1b2f73" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = (await cookies()).get("theme")?.value === "dark" ? "dark" : "light";
  return (
    <html lang="ka" data-theme={theme} className={firaGo.variable} suppressHydrationWarning>
      <body>
        <AppSetup />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
