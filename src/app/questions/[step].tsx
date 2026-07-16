import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Fonts } from "@/constants/theme";
import { QUESTIONS, useQuestionnaire } from "@/contexts/questionnaire-context";
import { EmergencyButton } from "@/components/emergency-button";
import { ProgressBar } from "@/components/progress-bar";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

export default function QuestionScreen() {
  const { step } = useLocalSearchParams<{ step: string }>();
  const stepNumber = parseInt(step ?? "1", 10);
  const question = QUESTIONS[stepNumber - 1];
  const theme = useTheme();
  const scale = useScale();
  const insets = useSafeAreaInsets();
  const { answers, setAnswer } = useQuestionnaire();
  const selected = answers[stepNumber] ?? [];
  const isLast = stepNumber === QUESTIONS.length;

  if (!question) return null;

  const toggle = (text: string) => {
    if (!question.multiple) {
      setAnswer(stepNumber, selected.includes(text) ? [] : [text]);
      return;
    }
    if (text === "Peu importe") {
      setAnswer(stepNumber, selected.includes(text) ? [] : [text]);
      return;
    }
    const without = selected.filter((s) => s !== "Peu importe");
    setAnswer(
      stepNumber,
      without.includes(text)
        ? without.filter((s) => s !== text)
        : [...without, text],
    );
  };

  const handleNext = () => {
    if (
      stepNumber === 1 &&
      selected.includes("Oui, j'ai besoin d'aide maintenant")
    ) {
      router.push("/emergency");
      return;
    }
    if (isLast) {
      router.replace("/(tabs)/resources");
    } else {
      router.push(`/questions/${stepNumber + 1}` as any);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* ── Header ──────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.headerSide,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="chevron-back" size={24} color={theme.textSecondary} />
        </Pressable>

        <EmergencyButton />

        <Pressable
          onPress={() => router.replace("/(tabs)/resources")}
          style={({ pressed }) => [
            styles.headerSide,
            styles.headerSideRight,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="close" size={22} color={theme.textSecondary} />
        </Pressable>
      </View>

      {/* ── Contenu scrollable ──────────────────────────────────── */}
      <View style={styles.scrollWrapper}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={[
              styles.label,
              { color: theme.primaryDark, fontSize: scale(14) },
            ]}
          >
            {question.label}
          </Text>

          <Text
            style={[
              styles.question,
              { color: theme.text, fontSize: scale(24) },
            ]}
          >
            {question.question}
          </Text>

          <View style={styles.options}>
            {question.options.map((option) => {
              const isSelected = selected.includes(option.text);
              return (
                <Pressable
                  key={option.text}
                  onPress={() => toggle(option.text)}
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  {isSelected ? (
                    <LinearGradient
                      colors={[
                        `${theme.gradientStart}70`,
                        `${theme.gradientEnd}70`,
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[
                        styles.option,
                        { borderColor: theme.gradientStart },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          {
                            color: theme.text,
                            fontFamily: Fonts.semiBold,
                            fontSize: scale(16),
                          },
                        ]}
                      >
                        {option.text}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <View
                      style={[styles.option, { borderColor: theme.border }]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          {
                            color: theme.text,
                            fontFamily: Fonts.regular,
                            fontSize: scale(16),
                          },
                        ]}
                      >
                        {option.text}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <LinearGradient
          colors={[`${theme.background}00`, theme.background]}
          pointerEvents="none"
          style={styles.scrollFade}
        />
      </View>

      {/* ── Footer fixe: bouton + barre de progrès ──────────────── */}
      <View style={styles.footer}>
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <LinearGradient
            colors={[theme.gradientStart, theme.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextBtn}
          >
            <Text style={[styles.nextText, { fontSize: scale(18) }]}>
              {isLast ? "Finir le questionnaire" : "Question suivante"}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="black" />
          </LinearGradient>
        </Pressable>
        <ProgressBar current={stepNumber} total={QUESTIONS.length} />
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  pressed: { opacity: 0.7 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerSide: {
    padding: 4,
    width: 40,
    alignItems: "flex-start",
  },
  headerSideRight: {
    alignItems: "flex-end",
  },

  scroll: {
    paddingHorizontal: 30,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 20,
    alignItems: "center",
  },
  label: {
    fontFamily: Fonts.semiBold,
    letterSpacing: 0.8,
    alignSelf: "stretch",
  },
  question: {
    fontFamily: Fonts.bold,
    lineHeight: 34,
    alignSelf: "stretch",
  },
  options: { gap: 10, alignSelf: "stretch" },
  option: {
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingVertical: 17,
    paddingHorizontal: 22,
    alignItems: "center",
  },
  optionText: {
    textAlign: "center",
    lineHeight: 22,
  },

  scrollWrapper: {
    flex: 1,
  },
  scrollFade: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  footer: {
    paddingHorizontal: 30,
    alignItems: "center",
    gap: 8,
  },
  nextBtn: {
    borderTopLeftRadius: BorderRadius.full,
    borderBottomLeftRadius: BorderRadius.full,
    paddingVertical: 16,
    paddingLeft: 24,
    paddingRight: 120,
    alignSelf: "flex-end",
    marginRight: -150,
    marginTop: 20,
    marginBottom: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  nextText: {
    fontFamily: Fonts.semiBold,
    color: "black",
  },
});
