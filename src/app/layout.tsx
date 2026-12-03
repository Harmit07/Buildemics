import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getSessionUser, getSiteUrl } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Buildemics Student Directory — Student Research & Projects",
    template: "%s | Buildemics Student Directory",
  },
  description:
    "Discover high school researchers and builders mentored by PhDs at Buildemics. Browse student research papers, technical projects, and verified skills.",
  openGraph: {
    type: "website",
    siteName: "Buildemics Student Directory",
    title: "Buildemics Student Directory",
    description:
      "Searchable public directory of Buildemics student researchers, projects, and skills.",
  },
  alternates: {
    types: {
      "text/plain": `${siteUrl}/llms.txt`,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh flex flex-col bg-chalk text-ink font-sans">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader user={user} />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
