import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SN-QueryFlow | ServiceNow GlideRecord & GlideAggregate Builder",
  description:
    "Visual ServiceNow GlideRecord and GlideAggregate query builder, encoded query compiler, and server-side JavaScript generator backed by Cloudflare Pages & D1.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#0B0A09] text-[#F4EFEA] font-sans selection:bg-[#FF9F1C]/25 selection:text-[#FFD180]">
        {children}
      </body>
    </html>
  );
}
