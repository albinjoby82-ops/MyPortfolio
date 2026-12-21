import type { Metadata } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import Nav from "@/components/Nav";
import ContactBand from "@/components/ContactBand";
import { getProjects } from "@/lib/projects";
import { site } from "@/content/site";
import "./globals.css";

// Self-hosted by next/font — no CDN request, no layout shift.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-public-sans",
  display: "swap",
});

const title = `${site.name} — Engineering portfolio`;

// Declaring the size lets link-preview crawlers lay the card out
// without downloading the image first.
const shareImage = {
  url: site.shareImage,
  width: 1200,
  height: 630,
  alt: title,
};

export const metadata: Metadata = {
  // Makes every Open Graph image/URL below absolute, which link previews need.
  metadataBase: new URL(site.url),
  title,
  description: site.heroLede,
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description: site.heroLede,
    url: "/",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.heroLede,
    images: [shareImage],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bricolage.variable} ${publicSans.variable}`}>
      <body>
        {/* The page shell: a 1440px sheet of paper floating on the desk. */}
        <div className="mx-auto max-w-[1440px] px-0 py-0 md:p-[26px]">
          <div className="overflow-clip rounded-[20px] bg-paper shadow-[var(--shadow-shell)]">
            <Nav
              projects={getProjects().map(({ slug, no, title, kind, tint }) => ({ slug, no, title, kind, tint }))}
            />
            <main>{children}</main>
            <ContactBand />
          </div>
        </div>
      </body>
    </html>
  );
}
