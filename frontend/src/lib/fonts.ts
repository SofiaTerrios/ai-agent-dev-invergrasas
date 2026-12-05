import { Archivo, Instrument_Sans } from "next/font/google";

// Tipografías compartidas por la landing, el acceso y el panel
export const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-archivo" });
export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });
