import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  label: string;
  onPress: () => void;
};

export function OutlineButton({ label, onPress }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={[theme.gradientStart, theme.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientBorder}
      >
        <View style={[styles.inner, { backgroundColor: theme.background }]}>
          <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "stretch",
    paddingHorizontal: 18,
  },
  gradientBorder: {
    borderRadius: BorderRadius.full,
    padding: 2,
  },
  inner: {
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: "center",
  },
  label: {
    fontSize: 18,
    fontFamily: Fonts.semiBold,
  },
  pressed: {
    opacity: 0.8,
  },
});
