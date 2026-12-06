import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LocaleProvider } from "../lib/client/i18n";
import { pageLocale, pageMessages } from "../lib/server/page-locale";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await pageMessages()).portal;
  return { title: meta.title, description: meta.description };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await pageLocale();
  return (
    <html lang={locale}>
      <body className="bg-paper font-sans text-ink antialiased">
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
