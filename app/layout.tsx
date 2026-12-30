import type { Metadata } from "next";
import localFont from "next/font/local";
import { NavigationEffects } from "@/components/Navigation";
import { MotionProvider } from "@/components/Motion";
import "./base.css";
import "./campaign.css";

const serif = localFont({
  src: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  variable: "--display", weight: "400", display: "swap"
});
const italic = localFont({
  src:"../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
  variable:"--italic",weight:"400",display:"swap"
});
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--sans", weight: "100 900", display: "swap"
});

export const metadata: Metadata = {
  title: { default: "Veloris GT — Engineered desire.", template: "%s — Veloris GT" },
  description: "Explore the Veloris GT, a fictional central-drive grand tourer. Discover its design, cockpit and personalisation options.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={serif.variable + " " + inter.variable + " " + italic.variable}>
    <body><MotionProvider><NavigationEffects />{children}</MotionProvider></body>
  </html>;
}
