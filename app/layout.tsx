import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/400-italic.css";
import { getSiteUrl } from "./lib/site-url";
import "./globals.css";

const title = "Learn 2 Love | Wellness Community for Women in Indonesia";
const description =
  "Learn 2 Love is a warm wellness community for women in Indonesia, offering mindful events, journaling, movement, and meaningful connection in Jakarta.";

const siteMetadata: Metadata = {
  applicationName: "Learn 2 Love",
  title: {
    default: title,
    template: "%s | Learn 2 Love",
  },
  description,
  referrer: "origin-when-cross-origin",
  keywords: [
    "Learn 2 Love",
    "wellness community Indonesia",
    "women wellness community Jakarta",
    "komunitas wellness perempuan",
    "komunitas perempuan Jakarta",
    "wellness event Jakarta",
    "journaling event Jakarta",
    "mindful movement Jakarta",
    "self love community Indonesia",
  ],
  authors: [{ name: "Learn 2 Love" }],
  creator: "Learn 2 Love",
  publisher: "Learn 2 Love",
  category: "Wellness & Community",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Learn 2 Love | A softer space for stronger women",
    description:
      "Come as you are. Move, reflect, connect, and grow at your own pace with a warm wellness community in Jakarta.",
    url: "/",
    siteName: "Learn 2 Love",
    type: "website",
    locale: "en_ID",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Learn 2 Love: A softer space for stronger women",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Learn 2 Love | A softer space for stronger women",
    description:
      "Mindful events, honest connection, and a warm wellness community for women in Indonesia.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    capable: true,
    title: "Learn 2 Love",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#a02553",
  colorScheme: "light",
};

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = await getSiteUrl();
  return { ...siteMetadata, metadataBase: new URL(siteUrl) };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-ID">
      <body>{children}</body>
    </html>
  );
}
