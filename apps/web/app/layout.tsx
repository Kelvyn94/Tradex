import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import { PwaRegister } from "@/components/pwa-register";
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
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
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
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <PwaRegister />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "hsl(220 39% 8%)",
              color: "hsl(210 25% 93%)",
              border: "1px solid hsl(219 25% 15%)",
              fontSize: "0.875rem",
              borderRadius: "12px",
            },
            success: {
              iconTheme: {
                primary: "hsl(153 68% 46%)",
                secondary: "hsl(220 39% 8%)",
              },
            },
            error: {
              iconTheme: {
                primary: "hsl(0 75% 59%)",
                secondary: "hsl(220 39% 8%)",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
