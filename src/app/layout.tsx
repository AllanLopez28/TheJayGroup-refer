import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import { site } from "@/lib/site";
import "./globals.css";

const title = `${site.title} | ${site.name}`;

// The icons and the link preview image are the files next to this one:
// favicon.ico, icon.png, apple-icon.png and opengraph-image.png.
export const metadata: Metadata = {
  // Link previews need the image's full address, so set SITE_URL where the page is hosted.
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  title,
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#21304e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
