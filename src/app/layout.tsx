import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { LiveBanner } from "@/components/LiveBanner";
import { LiveBannerBar } from "@/components/LiveBannerBar";
import { SignInPrompt } from "@/components/SignInPrompt";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSession } from "@/lib/auth";
import { getFirebaseConfig } from "@/lib/firebase-config";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SaaSListingHub AI Tools & Business Directory",
    template: "%s · SaaSListingHub",
  },
  description:
    "Discover and submit AI tools, SaaS products, software, startups, and businesses. Listing on SaaSListingHub is free.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang="en" className={sans.variable}>
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-NGGSL6RT"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){
 c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
 t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
 y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
 })(window, document, "clarity", "script", "zu1lf7ermf");`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col overflow-x-hidden antialiased">
        <SiteHeader
          user={
            session
              ? { name: session.name, email: session.email, role: session.role }
              : null
          }
        />
        <Suspense fallback={<LiveBannerBar />}>
          <LiveBanner />
        </Suspense>
        <SignInPrompt
          config={getFirebaseConfig()}
          signedIn={Boolean(session)}
        />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter owner={session?.role === "admin"} />
      </body>
    </html>
  );
}
