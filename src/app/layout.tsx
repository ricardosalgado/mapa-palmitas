import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Palmitas · Mapa vivo | Corregimiento San Sebastián de Palmitas, Medellín",
  description:
    "Mapa interactivo y colaborativo del corregimiento 50 San Sebastián de Palmitas (Medellín): red de caminos, patrimonio histórico-cultural, posadas y alojamientos, fincas de vocación turística, bienes y servicios, límites veredales, hidrografía y relieve. Capas activables, aportes ciudadanos con moderación e importación GeoJSON.",
  keywords: [
    "San Sebastián de Palmitas",
    "corregimiento 50",
    "Medellín rural",
    "mapa interactivo",
    "cartografía colaborativa",
    "veredas",
    "GeoMedellín",
    "OpenStreetMap",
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
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-night-950 font-sans text-mist-200 antialiased">{children}</body>
    </html>
  );
}
