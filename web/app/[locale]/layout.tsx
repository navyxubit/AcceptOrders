import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { Metadata } from "next";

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

export default async function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
