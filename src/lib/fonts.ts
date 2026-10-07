import { IBM_Plex_Sans_Arabic, Cairo } from "next/font/google";

export const bodyFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const headingFont = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-heading",
  display: "swap",
});
