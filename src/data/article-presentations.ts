export const articleLayouts = [
  { value: "modern-magazine", label: "Modern Magazine", description: "Cinematic, bold editorial storytelling." },
  { value: "technical-report", label: "Technical Report", description: "Blueprint panels and structured data." },
  { value: "minimal-editorial", label: "Minimal Editorial", description: "Warm, spacious long-form reading." },
  { value: "race-report", label: "Race Report", description: "Event-led coverage and results." },
] as const;

export const articlePalettes = [
  { value: "carbon-ivory-red", label: "Carbon / Ivory / Racing Red" },
  { value: "blueprint", label: "Navy / Blueprint / Cyan" },
  { value: "warm-ivory", label: "Warm Ivory / Charcoal / Grey" },
  { value: "graphite-sector", label: "Graphite / White / Sector Yellow" },
] as const;

export const articleTypographies = [
  { value: "condensed", label: "Condensed motorsport" },
  { value: "serif", label: "Editorial serif" },
  { value: "sans", label: "Modern sans-serif" },
  { value: "mono", label: "Technical mono" },
] as const;

export type ArticleLayout = (typeof articleLayouts)[number]["value"];
export type ArticlePalette = (typeof articlePalettes)[number]["value"];
export type ArticleThemeMode = "light" | "dark";
export type ArticleTypography = (typeof articleTypographies)[number]["value"];
export type MagazineHeroImageSide = "left" | "right";
export type MagazineHeroProportion = "50-50" | "55-45";

export interface ArticleColors {
  accent: string;
  background: string;
  surface: string;
  text: string;
  secondaryText: string;
  technical: string;
}

export interface ArticlePresentation {
  layout: ArticleLayout;
  palette: ArticlePalette;
  mode: ArticleThemeMode;
  typography: ArticleTypography;
  colors: ArticleColors;
  magazine: {
    coverEnabled: boolean;
    heroImageSide: MagazineHeroImageSide;
    heroProportion: MagazineHeroProportion;
    issueNumber: string;
  };
}

const paletteColors: Record<ArticlePalette, Record<ArticleThemeMode, ArticleColors>> = {
  "carbon-ivory-red": {
    light: { accent: "#d52b32", background: "#f4f1e9", surface: "#fffefa", text: "#202326", secondaryText: "#565b60", technical: "#8a3034" },
    dark: { accent: "#f04b52", background: "#151719", surface: "#202326", text: "#f5f2eb", secondaryText: "#c0c3c4", technical: "#ff777c" },
  },
  blueprint: {
    light: { accent: "#087f9d", background: "#edf5f8", surface: "#ffffff", text: "#10243b", secondaryText: "#35536b", technical: "#087f9d" },
    dark: { accent: "#42d5f2", background: "#09192a", surface: "#102b45", text: "#f4fbff", secondaryText: "#bdd6e8", technical: "#66e2f5" },
  },
  "warm-ivory": {
    light: { accent: "#9b4438", background: "#f5f0e5", surface: "#fffdf7", text: "#292824", secondaryText: "#66635c", technical: "#837b70" },
    dark: { accent: "#df8978", background: "#211f1b", surface: "#302d27", text: "#f6f0e5", secondaryText: "#d1c8b9", technical: "#bdad99" },
  },
  "graphite-sector": {
    light: { accent: "#b2860a", background: "#f1f0eb", surface: "#ffffff", text: "#25282a", secondaryText: "#55595a", technical: "#866809" },
    dark: { accent: "#f0ca55", background: "#17191a", surface: "#25282a", text: "#f8f7f2", secondaryText: "#d1d2cd", technical: "#f0ca55" },
  },
};

const layoutPalettes: Record<ArticleLayout, ArticlePalette> = {
  "modern-magazine": "carbon-ivory-red",
  "technical-report": "blueprint",
  "minimal-editorial": "warm-ivory",
  "race-report": "graphite-sector",
};

export function createArticlePresentation(
  layout: ArticleLayout = "modern-magazine",
): ArticlePresentation {
  const palette = layoutPalettes[layout];
  const typography: Record<ArticleLayout, ArticleTypography> = {
    "modern-magazine": "condensed",
    "technical-report": "mono",
    "minimal-editorial": "serif",
    "race-report": "condensed",
  };
  return {
    layout,
    palette,
    mode: "light",
    typography: typography[layout],
    colors: { ...paletteColors[palette].light },
    magazine: {
      coverEnabled: true,
      heroImageSide: "left",
      heroProportion: "55-45",
      issueNumber: "01",
    },
  };
}

export function normalizeArticlePresentation(
  value?: ArticlePresentation,
): ArticlePresentation {
  const layout = value?.layout && isArticleLayout(value.layout)
    ? value.layout
    : "modern-magazine";
  const defaults = createArticlePresentation(layout);
  return {
    ...defaults,
    ...value,
    colors: { ...defaults.colors, ...value?.colors },
    magazine: { ...defaults.magazine, ...value?.magazine },
  };
}

export function colorsForPalette(
  palette: ArticlePalette,
  mode: ArticleThemeMode,
): ArticleColors {
  return { ...paletteColors[palette][mode] };
}

export function isArticleLayout(value: string): value is ArticleLayout {
  return articleLayouts.some((layout) => layout.value === value);
}

export function isArticlePalette(value: string): value is ArticlePalette {
  return articlePalettes.some((palette) => palette.value === value);
}

export function isArticleTypography(value: string): value is ArticleTypography {
  return articleTypographies.some((typography) => typography.value === value);
}
