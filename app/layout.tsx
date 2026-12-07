import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Poppins } from "next/font/google";
import { Toaster } from "sonner";
import { ConvexClientProvider } from "@/components/convex-client-provider";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Used only for the till-slip order summary.
const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Breakfast Board",
  description: "Office breakfast orders for Emma",
  // Lets iPhones run it as a Home Screen app, which iOS requires for push.
  appleWebApp: { capable: true, title: "Breakfast Board", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#29892f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${plexMono.variable}`}>
      <body className="min-h-dvh antialiased">
        <ConvexClientProvider>{children}</ConvexClientProvider>
        <Toaster position="top-center" closeButton toastOptions={{ className: "font-sans" }} />
      </body>
    </html>
  );
}
