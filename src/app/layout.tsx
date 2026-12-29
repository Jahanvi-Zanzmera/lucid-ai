import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import AppProviders from "@/store/providers/app-providers";
import LayoutWrapper from "@/components/layout/layout-wrapper";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: [
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lucid Art Intelligence",
  description: "Lucid Art Intelligence is a platform for artists to showcase their work and connect with others.With Lucid Art Intelligence, you can find the perfect art for your project, connect with artists, and license art with confidence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${montserrat.variable} antialiased`}>
        <AppProviders>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </AppProviders>
      </body>
    </html>
  );
}
