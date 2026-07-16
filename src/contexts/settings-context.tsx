import { createContext, useContext, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ColorSchemePreference = "light" | "dark" | "system";
export type TextSize = "small" | "medium" | "large" | "xl";

export const TEXT_SCALE: Record<TextSize, number> = {
  small: 1,
  medium: 1.1,
  large: 1.2,
  xl: 1.35,
};

type SettingsContextType = {
  colorSchemePreference: ColorSchemePreference;
  setColorSchemePreference: (v: ColorSchemePreference) => void;
  textSize: TextSize;
  setTextSize: (v: TextSize) => void;
  resolvedScheme: "light" | "dark";
};

// ─── Contexte ─────────────────────────────────────────────────────────────────

const SettingsContext = createContext<SettingsContextType>({
  colorSchemePreference: "system",
  setColorSchemePreference: () => {},
  textSize: "medium",
  setTextSize: () => {},
  resolvedScheme: "light",
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme() ?? "light";
  const [colorSchemePreference, setColorSchemePreference] = useState<ColorSchemePreference>("system");
  const [textSize, setTextSize] = useState<TextSize>("medium");

  const resolvedScheme = colorSchemePreference === "system" ? systemScheme : colorSchemePreference;

  return (
    <SettingsContext.Provider value={{
      colorSchemePreference,
      setColorSchemePreference,
      textSize,
      setTextSize,
      resolvedScheme,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);