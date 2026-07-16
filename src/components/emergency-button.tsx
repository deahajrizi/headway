import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function EmergencyButton() {
  const theme = useTheme();

  return (
    <Pressable
      onPress={() => router.push("/emergency")}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <LinearGradient
        colors={[theme.gradientStart, theme.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientBorder}
      >
        <View style={[styles.inner, { backgroundColor: theme.background }]}>
          <MaterialCommunityIcons name="heart-outline" size={20} color={theme.gradientStart} />
          <Text style={[styles.label, { color: theme.text }]}>
            Besoin d'aide tout de suite?
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradientBorder: {
    borderRadius: BorderRadius.full,
    padding: 1.5,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: BorderRadius.full,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  label: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.8,
  },
});
