import {
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";

import { QuestionnaireProvider } from "@/contexts/questionnaire-context";
import { SettingsProvider, useSettings } from "@/contexts/settings-context";

// ─── Layout interne (accès au contexte settings) ──────────────────────────────

function RootLayoutContent() {
  const { resolvedScheme } = useSettings();

  return (
    <ThemeProvider value={resolvedScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="get-started" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="resource/[id]" />
        <Stack.Screen name="questions/[step]" />
        <Stack.Screen name="emergency" />
      </Stack>
    </ThemeProvider>
  );
}

// ─── Layout racine ────────────────────────────────────────────────────────────

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  if (!fontsLoaded) return null;

  return (
    <SettingsProvider>
      <QuestionnaireProvider>
        <RootLayoutContent />
      </QuestionnaireProvider>
    </SettingsProvider>
  );
}