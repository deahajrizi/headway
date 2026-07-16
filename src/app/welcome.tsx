import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ProgressBar } from "@/components/progress-bar";

export default function WelcomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.text }]}>
          Bienvenue sur Headway
        </Text>

        <Text style={[styles.subtitle, { color: theme.text }]}>
          À Genève, de nombreuses ressources existent pour soutenir les jeunes
          en matière de santé mentale.
        </Text>

        <Image
          source={require("@/assets/images/welcome_image.jpg")}
          style={styles.illustration}
          accessibilityLabel="Deux personnes discutant ensemble autour d'un café"
        />

        <Text style={[styles.subtitle, { color: theme.text }]}>
          Cette application les regroupe en un seul endroit pour t'aider à
          trouver celle qui correspond à ta situation.
        </Text>

        <Pressable
          onPress={() => router.push("/get-started")}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <LinearGradient
            colors={[theme.gradientStart, theme.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            // Dépasse volontairement le bord droit pour l'effet "coupé"
            style={styles.button}
          >
            <Text style={styles.buttonText}>Continuer</Text>
            <Ionicons name="chevron-forward" size={20} color="black" />
          </LinearGradient>
        </Pressable>

      </ScrollView>
      <ProgressBar current={1} total={2} />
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
    gap: 24,
    paddingTop: 40,
    paddingBottom: 24,
  },
  title: {
    fontSize: 34,
    fontFamily: Fonts.extraBold,
    textAlign: "center",
    lineHeight: 30,
    paddingTop: 50,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: Fonts.regular,
    textAlign: "center",
    lineHeight: 24,
  },
  illustration: {
    width: 350,
    height: 260,
  },
  button: {
    borderTopLeftRadius: BorderRadius.full,
    borderBottomLeftRadius: BorderRadius.full,
    paddingVertical: 16,
    paddingLeft: 24,
    paddingRight: 120,
    alignSelf: "flex-end",
    marginRight: -150,
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  buttonText: {
    color: "black",
    fontSize: 18,
    fontFamily: Fonts.semiBold,
  },
  pressed: {
    opacity: 0.8,
  },
});
