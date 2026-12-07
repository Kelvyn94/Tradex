import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "TRADEX | Trading Intelligence Platform",
  description:
    "A professional trading journal and market intelligence platform for performance tracking and smart money insights.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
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
