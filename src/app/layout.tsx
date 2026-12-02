import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "Entreno en Casa",
  description: "Rutina de recomposición corporal en casa: glúteos, brazos, pecho y abdomen.",
  applicationName: "Entreno en Casa",
  appleWebApp: { capable: true, title: "Entreno", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/pwa-icon/192", type: "image/png", sizes: "192x192" }],
    apple: [{ url: "/pwa-icon/180", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh antialiased">
        <main className="mx-auto min-h-dvh max-w-md px-4 pb-28 pt-safe">{children}</main>
        <BottomNav />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
