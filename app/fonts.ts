import { preload } from "react-dom";
import "./fonts.css";

// The font files are in public/fonts, their CSS in fonts.css. The classes set the --font-* variables.
// Kanban wall type: Kalam (hand-lettered) for headings only, Work Sans for everything you read and tap.
export const hand = {
  variable: "ff-tb-hand",
  preload: ["/fonts/kalam-latin.c1bc5092.woff2"],
};

export const sans = {
  variable: "ff-tb-sans",
  preload: ["/fonts/work-sans-latin.72cd8f67.woff2"],
};

/** Asks for the main files before the CSS is read. Call it in the layout with the fonts the page uses. */
export function preloadFonts(...fonts: { readonly preload: readonly string[] }[]) {
  for (const href of fonts.flatMap((font) => font.preload)) {
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
