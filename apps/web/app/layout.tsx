import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import { PwaRegister } from "@/components/pwa-register";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TRADEX | Trading Intelligence Platform",
  applicationName: "TRADEX",
  description:
    "A professional trading journal and market intelligence platform for performance tracking and smart money insights.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TRADEX",
  },
  icons: {
    icon: [
      { url: "/tradex-app-icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/tradex-app-icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/tradex-app-icon-192.png"],
    apple: [{ url: "/tradex-app-icon-192.png", type: "image/png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090f1a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider>
          <PwaRegister />
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                border: "1px solid hsl(var(--border))",
                fontSize: "0.875rem",
                borderRadius: "12px",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
