import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type Props = {
  current: number;
  total: number;
};

export function ProgressBar({ current, total }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const progress = current / total;

  return (
    <View style={[styles.container, {paddingBottom: insets.bottom}]}>
      <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
        <LinearGradient
          colors={[theme.gradientStart, theme.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${progress * 100}%` }]}
        />
      </View>
      <Text style={[styles.label, { color: theme.text }]}>
        {current} sur {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: 6,
  },
  track: {
    width: "65%",
    height: 7,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: BorderRadius.full,
  },
  label: {
    fontSize: 12,
    fontFamily: Fonts.regular,
  },
});
