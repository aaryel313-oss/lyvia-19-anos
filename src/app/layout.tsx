import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  title: "Lyvia – 19 Anos | Convite Digital",
  description:
    "Você está convidado para celebrar os 19 anos da Lyvia! Sábado, 09/01/2027 às 14h.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased selection:bg-celeste-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
