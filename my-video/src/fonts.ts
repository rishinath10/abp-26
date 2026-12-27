import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts are stored in public/ so renders never depend on reaching Google Fonts.
export const anton = "Anton";
export const outfit = "Outfit";

loadFont({
  family: anton,
  url: staticFile("Anton-Regular.woff2"),
  weight: "400",
});
loadFont({
  family: outfit,
  url: staticFile("Outfit-Variable.woff2"),
  weight: "100 900",
});
