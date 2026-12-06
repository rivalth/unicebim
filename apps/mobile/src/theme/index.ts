import { useMemo } from "react";
import { Platform, useColorScheme } from "react-native";
import { categoryColor } from "@unicebim/shared";

/* ------------------------------- palette ------------------------------- */

export type ThemeColors = {
  /** Page background. */
  background: string;
  /** Cards and sheets. */
  surface: string;
  /** Cards sitting on top of other cards. */
  surfaceElevated: string;
  /** Inputs, chips, track backgrounds. */
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textFaint: string;
  /** Brand blue, taken from the unicebim logo (#0057E8). */
  primary: string;
  /** Saturated brand fill for buttons and hero surfaces. */
  brand: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  income: string;
  incomeSoft: string;
  expense: string;
  expenseSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  overlay: string;
  /** Flat tints used to tell wallet cards apart. */
  walletTints: string[];
};

const dark: ThemeColors = {
  background: "#0A0B12",
  surface: "#12141F",
  surfaceElevated: "#191C2A",
  surfaceMuted: "#1E2233",
  border: "rgba(255,255,255,0.07)",
  borderStrong: "rgba(255,255,255,0.14)",
  text: "#F7F8FC",
  textMuted: "#8E94AC",
  textFaint: "#5C627A",
  primary: "#4D8DFF",
  brand: "#0057E8",
  primarySoft: "rgba(77,141,255,0.16)",
  primaryText: "#FFFFFF",
  accent: "#22D3EE",
  income: "#34D399",
  incomeSoft: "rgba(52,211,153,0.14)",
  expense: "#FB7185",
  expenseSoft: "rgba(251,113,133,0.14)",
  warning: "#FBBF24",
  warningSoft: "rgba(251,191,36,0.14)",
  danger: "#FB7185",
  overlay: "rgba(4,5,10,0.6)",
  walletTints: ["#0057E8", "#0E7490", "#047857", "#B45309", "#6D28D9"],
};

const light: ThemeColors = {
  background: "#F4F5FA",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  surfaceMuted: "#EEF0F7",
  border: "rgba(15,23,42,0.07)",
  borderStrong: "rgba(15,23,42,0.14)",
  text: "#0F172A",
  textMuted: "#64748B",
  textFaint: "#94A3B8",
  primary: "#0057E8",
  brand: "#0057E8",
  primarySoft: "rgba(0,87,232,0.10)",
  primaryText: "#FFFFFF",
  accent: "#0891B2",
  income: "#059669",
  incomeSoft: "rgba(5,150,105,0.10)",
  expense: "#E11D48",
  expenseSoft: "rgba(225,29,72,0.10)",
  warning: "#D97706",
  warningSoft: "rgba(217,119,6,0.12)",
  danger: "#E11D48",
  overlay: "rgba(15,23,42,0.35)",
  walletTints: ["#0057E8", "#0E7490", "#047857", "#B45309", "#6D28D9"],
};

/* ------------------------------- scales -------------------------------- */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const typography = {
  display: { fontSize: 40, lineHeight: 46, fontWeight: "800" },
  title: { fontSize: 26, lineHeight: 32, fontWeight: "800" },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: "700" },
  body: { fontSize: 15, lineHeight: 21, fontWeight: "500" },
  label: { fontSize: 13, lineHeight: 18, fontWeight: "600" },
  caption: { fontSize: 11, lineHeight: 15, fontWeight: "600" },
} as const;

/** Motion constants — one place so every screen feels like the same app. */
export const motion = {
  spring: { damping: 20, stiffness: 200, mass: 0.9 },
  springSoft: { damping: 24, stiffness: 140, mass: 1 },
  fast: 140,
  base: 200,
  slow: 320,
  /** Delay between items of a staggered entrance. Deliberately small: the list
   *  should settle almost at once, not perform. */
  stagger: 22,
  /** Items past this index skip the stagger entirely. */
  staggerCap: 4,
  /** Vertical travel of an entering element. */
  enterOffset: 8,
} as const;

export type Elevation = "none" | "sm" | "md" | "lg";

function shadowFor(elevation: Elevation, isDark: boolean) {
  if (elevation === "none") return {};

  const opacity = isDark ? { sm: 0.35, md: 0.45, lg: 0.55 } : { sm: 0.06, md: 0.09, lg: 0.14 };
  const geometry = {
    sm: { height: 2, radius: 8, android: 2 },
    md: { height: 6, radius: 18, android: 5 },
    lg: { height: 14, radius: 32, android: 10 },
  }[elevation];

  return Platform.select({
    ios: {
      shadowColor: isDark ? "#000000" : "#0F172A",
      shadowOpacity: opacity[elevation],
      shadowOffset: { width: 0, height: geometry.height },
      shadowRadius: geometry.radius,
    },
    android: { elevation: geometry.android },
    default: {},
  });
}

/* ----------------------------- categories ------------------------------ */

export type CategoryVisual = {
  icon: string;
  color: string;
};

/** Ionicon per category; the hue comes from the shared package. */
const CATEGORY_ICONS: Record<string, string> = {
  // expense
  "Sosyal/Keyif": "sparkles",
  Beslenme: "restaurant",
  Ulaşım: "bus",
  Sabitler: "repeat",
  Okul: "school",
  // income
  "KYK/Burs": "school-outline",
  "Aile Harçlığı": "heart",
  "Freelance/Ek İş": "laptop",
  // both
  Diğer: "ellipsis-horizontal",
};

export function categoryVisual(category: string): CategoryVisual {
  return {
    icon: CATEGORY_ICONS[category] ?? "pricetag",
    color: categoryColor(category),
  };
}

/* -------------------------------- hook --------------------------------- */

export type Theme = {
  colors: ThemeColors;
  isDark: boolean;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  motion: typeof motion;
  shadow: (elevation: Elevation) => object;
};

export function useTheme(): Theme {
  const scheme = useColorScheme();
  const isDark = scheme !== "light";

  return useMemo(
    () => ({
      colors: isDark ? dark : light,
      isDark,
      spacing,
      radius,
      typography,
      motion,
      shadow: (elevation: Elevation) => shadowFor(elevation, isDark) ?? {},
    }),
    [isDark],
  );
}
