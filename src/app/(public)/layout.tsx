import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL("https://rayanacosta.adv.br"),
  title: "Rayana Costa — Execução Penal",
  description: `Defesa criminal estratégica e humana. ${SITE.oab}.`,
  icons: {
    icon: "/icon-favicon.svg",
  },
  openGraph: {
    title: "Rayana Costa — Execução Penal",
    description: `Defesa criminal estratégica e humana. ${SITE.oab}.`,
    url: "https://rayanacosta.adv.br",
    siteName: "Rayana Costa Advocacia",
    images: [
      {
        url: "https://rayanacosta.adv.br/imagens/logo-escuro.jpg",
        width: 1200,
        height: 630,
        alt: "Rayana Costa — Execução Penal",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-black text-offwhite antialiased">
      <Navbar />
      <main className="pt-20 sm:pt-24">{children}</main>
      <Footer />
    </div>
  );
}