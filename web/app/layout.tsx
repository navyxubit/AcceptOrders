import type { Metadata } from "next";
import { Providers } from "@/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "AcceptOrders — Global Talent, On Demand",
  description:
    "Cross-border freelancing marketplace connecting employers with global talent. Secure Escrow payments, 10 categories, 3 task modes.",
  keywords: [
    "freelance",
    "cross-border",
    "outsourcing",
    "marketplace",
    "Escrow",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
