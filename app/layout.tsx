import type { Metadata } from "next";
import localFont from "next/font/local";
import Nav from "@/components/Nav";
import ContactBand from "@/components/ContactBand";
import { getProjects } from "@/lib/projects";
import { site } from "@/content/site";
import "./globals.css";

// The font files live in app/fonts, so a build never depends on Google Fonts
// answering: next/font/google crashed the Cloudflare build when it didn't.
// They are Google's latin subsets, hence the matching unicode-range.
// Each weight is listed on its own so in-between weights in the CSS snap to one of
// them, as they always have.
const bricolage = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "700" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "800" },
  ],
  variable: "--font-bricolage",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const publicSans = localFont({
  src: [
    { path: "./fonts/public-sans-latin.woff2", weight: "400" },
    { path: "./fonts/public-sans-latin.woff2", weight: "500" },
    { path: "./fonts/public-sans-latin.woff2", weight: "600" },
    { path: "./fonts/public-sans-latin.woff2", weight: "700" },
  ],
  variable: "--font-public-sans",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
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
