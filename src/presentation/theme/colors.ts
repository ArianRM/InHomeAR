export const lightColors = {
  primary: "#6366F1",        // indigo-500
  primaryLight: "#EEF2FF",   // indigo-50
  secondary: "#F1F5F9",      // slate-100
  background: "#F8FAFC",     // slate-50
  surface: "#FFFFFF",        // white
  card: "#FFFFFF",           // white
  border: "#E2E8F0",         // slate-200
  text: "#0F172A",           // slate-900
  textSecondary: "#64748B",  // slate-500
  success: "#10B981",        // emerald-500
  successLight: "#ECFDF5",   // emerald-50
  warning: "#F59E0B",        // amber-500
  warningLight: "#FFFBEB",   // amber-50
  error: "#EF4444",          // red-500
  errorLight: "#FEF2F2",     // red-50
  disabled: "#CBD5E1",       // slate-300
  shadow: "#0F172A",
  accentGreen: "#10B981",
  accentLightGreen: "#ECFDF5",
};

export const darkColors = {
  primary: "#818CF8",        // indigo-400
  primaryLight: "#1E1B4B",   // indigo-950
  secondary: "#1E293B",      // slate-800
  background: "#0F172A",     // slate-900
  surface: "#1E293B",        // slate-800
  card: "#1E293B",           // slate-800
  border: "#334155",         // slate-700
  text: "#F8FAFC",           // slate-50
  textSecondary: "#94A3B8",  // slate-400
  success: "#34D399",        // emerald-400
  successLight: "#022C22",   // emerald-950
  warning: "#FCD34D",        // amber-300
  warningLight: "#451A03",   // amber-950
  error: "#F87171",          // red-400
  errorLight: "#450A0A",     // red-950
  disabled: "#475569",       // slate-600
  shadow: "#000000",
  accentGreen: "#34D399",
  accentLightGreen: "#064E3B",
};

export type ThemeColors = typeof lightColors;

export let colors: ThemeColors = lightColors;

export function setThemeColors(theme: ThemeColors) {
  colors = theme;
}
