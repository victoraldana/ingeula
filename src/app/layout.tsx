import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "IngeULA | Plataforma Estudiantil de Trámites y Repositorio · FI-ULA",
    template: "%s | IngeULA · Plataforma Estudiantil FI-ULA",
  },
  icons: {
    icon: "/images/logo-fi-ula.png",
    apple: "/images/logo-fi-ula.png",
  },
  description:
    "Plataforma estudiantil de información, repositorio de escuelas, trámites OREFI 24/7 (en proyección) y herramientas de planificación de horarios para estudiantes de Ingeniería ULA. No es el portal oficial de la Facultad.",
  keywords: [
    "IngeULA",
    "Trámites Estudiantiles ULA",
    "OREFI ULA",
    "Planificador de Horarios Ingeniería ULA",
    "Repositorio Escuelas Ingeniería ULA",
    "La Hechicera",
    "Ingeniería de Sistemas",
    "Ingeniería Eléctrica",
    "Ingeniería Civil",
    "Ingeniería Mecánica",
    "Ingeniería Química",
    "Ingeniería Geológica",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white text-[#0A1628] antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
