import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/use-theme";
import { BorderRadius } from "@/constants/theme";

// ─── Config des onglets ───────────────────────────────────────────────────────

const TAB_ICONS: Record<string, { outline: keyof typeof Ionicons.glyphMap; filled: keyof typeof Ionicons.glyphMap; label: string }> = {
  resources:     { outline: "home-outline",                filled: "home",                label: "Accueil" },
  faq:           { outline: "information-circle-outline",  filled: "information-circle",  label: "FAQ" },
  questionnaire: { outline: "document-text-outline",       filled: "document-text",       label: "Questionnaire" },
  settings:      { outline: "settings-outline",            filled: "settings",            label: "Réglages" },
};

// ─── Composant ────────────────────────────────────────────────────────────────

export function NavigationBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <>
      <LinearGradient
        colors={[`${theme.background}00`, `${theme.primary}99`]}
        pointerEvents="none"
        style={styles.blurZone}
      />

      <View style={[styles.wrapper, { paddingBottom: insets.bottom}]}>
        <View style={[styles.pill, { backgroundColor: theme.background }]}>
          {state.routes.map((route: { key: string; name: string }, index: number) => {
            const isActive = state.index === index;
            const tab = TAB_ICONS[route.name];
            const iconName = tab ? (isActive ? tab.filled : tab.outline) : "ellipse";

            return (
              <Pressable
                key={route.key}
                onPress={() => navigation.navigate(route.name)}
                style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
              >
                {isActive ? (
                  <LinearGradient
                    colors={[theme.gradientEnd, theme.gradientStart]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.activeCircle}
                  >
                    <Ionicons name={iconName} size={25} color={theme.text} />
                  </LinearGradient>
                ) : (
                  <View style={styles.inactiveCircle}>
                    <Ionicons name={iconName} size={25} color={theme.textSecondary} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  blurZone: { position: "absolute", bottom: 0, left: 0, right: 0, height: 150 },
  wrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  pill: {
    flexDirection: "row",
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: "#E4E4E4",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.15,
    shadowRadius: 6.5,
    elevation: 8,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
  },
  activeCircle: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  inactiveCircle: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
});
