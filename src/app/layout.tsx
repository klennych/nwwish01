import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ExperienceProvider } from "@/components/ExperienceProvider";
import { NavigationChrome } from "@/components/NavigationChrome";
import { StarfieldCanvas } from "@/components/StarfieldCanvas";
import { getAdminSession, isPreviewEnabled } from "@/lib/server/auth";
import { getPublicSiteBundle } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#030612",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const bundle = await getPublicSiteBundle(false);
  const title =
    bundle.content.website.websiteTitle || "To Kanmani, From My Heart — 2026 → 2027";
  const description =
    "An interactive cinematic New Year archive and heart-to-heart keepsake dedicated to Kanmani.";

  return {
    title,
    description,
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "Kanmani 2027",
    },
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [preview, adminSession] = await Promise.all([
    isPreviewEnabled(),
    getAdminSession(),
  ]);
  const initialBundle = await getPublicSiteBundle(preview);

  return (
    <html
      lang="en"
      data-theme={initialBundle.content.website.theme}
      className="h-full antialiased"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:wght@400;500;600;700&family=Great+Vibes&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#030612] text-[#f6f2e8] selection:bg-amber-400/30 selection:text-amber-100">
        <ExperienceProvider
          initialBundle={initialBundle}
          initialIsAdmin={Boolean(adminSession)}
        >
          <StarfieldCanvas />
          <NavigationChrome />
          <div className="relative z-10 flex-1 flex flex-col">{children}</div>
        </ExperienceProvider>
      </body>
    </html>
  );
}
