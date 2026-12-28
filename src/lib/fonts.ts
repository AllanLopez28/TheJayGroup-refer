import { Anton, Libre_Bodoni, Plus_Jakarta_Sans } from "next/font/google";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const libreBodoni = Libre_Bodoni({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-libre-bodoni",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export const fontVariables = `${anton.variable} ${libreBodoni.variable} ${plusJakartaSans.variable}`;
