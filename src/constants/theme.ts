import { Platform } from "react-native";

export const Colors = {
  light: {
    // Textes
    text: "#1A1A2E",
    textSecondary: "#6B6B8A",

    // Fonds
    background: "#FFFFFF",
    backgroundCard: "#F5F0FF",
    backgroundElement: "#F5E7DC",
    backgroundSelected: "#DDD4FA",

    // Couleur principale
    primary: "#A48AF4",
    primaryDark: "#5535CC",

    // Dégradé
    gradientStart: "#A48AF4",
    gradientEnd: "#FABE91",

    // Couleurs urgence
    emergency: "#D63F6E",
    emergencyBackground: "#FFF0F5",

    // Bordures
    border: "#E8DEFF",
  },
  dark: {
    text: "#F0EBFF",
    textSecondary: "#9B9BB8",
    background: "#0F0F1A",
    backgroundCard: "#1A1529",
    backgroundElement: "#241E35",
    backgroundSelected: "#2E2645",
    primary: "#A48AF4",
    primaryDark: "#A590F5",
    gradientStart: "#A48AF4",
    gradientEnd: "#FABE91",
    emergency: "#E8507A",
    emergencyBackground: "#2A1020",
    border: "#2E2645",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  regular: "Poppins_400Regular",
  semiBold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
  extraBold: "Poppins_800ExtraBold",
} as const;

export const BorderRadius = {
  small: 8,
  medium: 16,
  large: 24,
  full: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
