import "./globals.css";
import "@/styles/ui.css";
import { Space_Grotesk, Hanken_Grotesk } from "next/font/google";
import Providers from "./providers";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hanken",
  display: "swap",
});

export const metadata = {
  title: "QPCSR Stream — Filmes, Séries e Ao Vivo",
  description:
    "Streaming de filmes, séries e canais ao vivo. Assista onde quiser, na TV ou no PC.",
};

export const viewport = {
  themeColor: "#1a1320",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${hankenGrotesk.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
