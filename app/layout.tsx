import type { Metadata } from "next";
import { Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Header } from "@/components/Header";
import { LINKS, PROFILE } from "@/data/profile";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ritik Raj — Full Stack Developer",
  description:
    "Portfolio of Ritik Raj, a MERN and Generative AI developer. A scroll-driven 3D video ribbon showcase followed by case studies, skills, achievements, and education.",
  keywords: [
    "Ritik Raj",
    "Full Stack Developer",
    "Next.js",
    "PostgreSQL",
    "Prisma",
    "MERN",
    "Generative AI",
  ],
  openGraph: {
    title: "Ritik Raj — Full Stack Developer",
    description:
      "Full stack apps, real-time systems and generative AI by Ritik Raj.",
    type: "website",
    locale: "en_IN",
    siteName: "Ritik Raj",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    jobTitle: PROFILE.role,
    email: LINKS.emailDisplay,
    telephone: LINKS.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: PROFILE.location,
    },
    sameAs: [LINKS.linkedin, LINKS.github, LINKS.leetcode],
  };

  return (
    <html
      lang="en"
      className={`${interTight.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-bg text-ink font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScrollProvider>
          <Header />
          <main>{children}</main>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
