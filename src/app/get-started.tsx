import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { BorderRadius, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { EmergencyButton } from "@/components/emergency-button";
import { GradientButton } from "@/components/gradient-button";
import { OutlineButton } from "@/components/outline-button";
import { ProgressBar } from "@/components/progress-bar";

export default function GetStartedScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
      >
        <EmergencyButton />

        <Image
          source={require("@/assets/images/headway_logo.png")}
          style={styles.illustration}
          accessibilityLabel="Deux personnes discutant ensemble autour d'un café"
        />

        <Text style={[styles.description, { color: theme.text }]}>
          Un petit questionnaire permet de mieux t'orienter, mais tu peux aussi
          explorer les ressources directement.
        </Text>

        <GradientButton
          label="Répondre au questionnaire"
          onPress={() => router.replace("/questions/1")}
        />

        <View style={styles.separator}>
          <View style={[styles.separatorLine, { backgroundColor: theme.border }]} />
          <Text style={[styles.separatorText, { color: theme.textSecondary }]}>ou</Text>
          <View style={[styles.separatorLine, { backgroundColor: theme.border }]} />
        </View>

        <OutlineButton
          label="Explorer par moi-même"
          onPress={() => router.replace("/(tabs)/resources")}
        />

      </ScrollView>
      <ProgressBar current={2} total={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 30,
    gap: 18,
    paddingTop: 40,
    paddingBottom: 24,
  },
  illustration: {
    width: 200,
    height: 200,
    margin: 20,
  },
  description: {
    fontSize: 18,
    fontFamily: Fonts.regular,
    textAlign: "center",
    lineHeight: 26,
    marginTop: 5,
    marginBottom: 20,
  },
  separator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: 200,
  },
  separatorLine: {
    flex: 1,
    height: 1,
  },
  separatorText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
});
