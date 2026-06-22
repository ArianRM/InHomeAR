import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  darkColors,
  lightColors,
  setThemeColors,
  ThemeColors,
} from "../../presentation/theme/colors";

type ThemeMode = "light" | "dark";

type ThemeContextValue = {
  colors: ThemeColors;
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("light");

  const currentColors = useMemo(
    () => (mode === "dark" ? darkColors : lightColors),
    [mode],
  );

  useEffect(() => {
    setThemeColors(currentColors);
  }, [currentColors]);

  const value = useMemo(
    () => ({
      colors: currentColors,
      mode,
      toggleTheme: () =>
        setMode((current) => (current === "dark" ? "light" : "dark")),
      setThemeMode: (newMode: ThemeMode) => setMode(newMode),
    }),
    [currentColors, mode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeContext must be used within a ThemeProvider");
  }
  return context;
}
