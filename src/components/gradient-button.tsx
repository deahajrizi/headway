import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BorderRadius, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  label: string;
  onPress: () => void;
  showChevron?: boolean;
};

export function GradientButton({ label, onPress, showChevron }: Props) {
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
        style={styles.button}
      >
        {showChevron ? (
          <View style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Ionicons name="chevron-forward" size={20} color="black" />
          </View>
        ) : (
          <Text style={styles.label}>{label}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "stretch",
    paddingHorizontal: 16,
  },
  button: {
    borderRadius: BorderRadius.full,
    paddingVertical: 18,
    alignItems: "center",
  },
  label: {
    color: "black",
    fontSize: 18,
    fontFamily: Fonts.semiBold,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pressed: {
    opacity: 0.8,
  },
});
