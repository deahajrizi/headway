import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Fonts } from "@/constants/theme";
import { QUESTIONS, useQuestionnaire } from "@/contexts/questionnaire-context";
import { GradientButton } from "@/components/gradient-button";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

export default function QuestionnaireScreen() {
  const theme = useTheme();
  const scale = useScale();
  const insets = useSafeAreaInsets();
  const { answers, isComplete, reset, activateFilters } = useQuestionnaire();

  const handleStart = () => {
    reset();
    router.push("/questions/1" as any);
  };

  if (!isComplete) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.emptyContent, { paddingTop: insets.top + 40 }]}>
          <View>
            <Text style={[styles.title, { color: theme.text, fontSize: scale(30) }]}>
              Trouve les ressources{"\n"}qui te correspondent
            </Text>
            <LinearGradient
              colors={[theme.gradientStart, `${theme.gradientEnd}00`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.titleUnderline}
            />
          </View>
          <Text style={[styles.subtitle, { color: theme.textSecondary, fontSize: scale(16) }]}>
            Réponds à quelques questions pour qu'on t'oriente vers les meilleures ressources selon ta situation.
          </Text>
          <GradientButton
            label="Commencer le questionnaire"
            showChevron
            onPress={handleStart}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text style={[styles.title, { color: theme.text, fontSize: scale(30) }]}>
            Mes réponses
          </Text>
          <LinearGradient
            colors={[theme.gradientStart, `${theme.gradientEnd}00`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.titleUnderline}
          />
        </View>
      </View>

      <View style={styles.scrollWrapper}>
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
        >
          {QUESTIONS.map((q, i) => {
            const stepNumber = i + 1;
            const selected = answers[stepNumber] ?? [];

            return (
              <Pressable
                key={stepNumber}
                onPress={() => router.push(`/questions/${stepNumber}` as any)}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.cardTop}>
                  <Text style={[styles.stepLabel, { color: theme.primaryDark, fontSize: scale(14) }]}>
                    Question {stepNumber}
                  </Text>
                  <Ionicons name="pencil-outline" size={16} color={theme.textSecondary} />
                </View>

                <Text style={[styles.questionText, { color: theme.text, fontSize: scale(15) }]}>
                  {q.question}
                </Text>

                {selected.length > 0 ? (
                  <View style={styles.chips}>
                    {selected.map((answer) => (
                      <LinearGradient
                        key={answer}
                        colors={[`${theme.gradientStart}60`, `${theme.gradientEnd}60`]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.chip, { borderColor: theme.gradientStart }]}
                      >
                        <Text style={[styles.chipText, { color: theme.text, fontSize: scale(14) }]}>
                          {answer}
                        </Text>
                      </LinearGradient>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.noAnswer, { color: theme.textSecondary, fontSize: scale(14) }]}>
                    Pas de réponse
                  </Text>
                )}
              </Pressable>
            );
          })}

          {/* ── Actions dans le scroll ───────────────────────────── */}
          <View style={styles.actions}>
            <GradientButton
              label="Voir mes ressources"
              showChevron
              onPress={() => { activateFilters(); router.replace("/(tabs)/resources"); }}
            />

            <Pressable onPress={handleStart} style={({ pressed }) => pressed && styles.pressed}>
              <Text style={[styles.secondaryLink, { color: theme.textSecondary, fontSize: scale(14) }]}>
                Refaire le questionnaire
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        <LinearGradient
          colors={[`${theme.background}00`, theme.background]}
          pointerEvents="none"
          style={styles.scrollFade}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pressed: { opacity: 0.7 },

  emptyContent: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 24,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: { fontFamily: Fonts.bold, lineHeight: 40 },
  titleUnderline: { height: 4, borderRadius: BorderRadius.full, width: 120, marginTop: 8 },
  subtitle: { fontFamily: Fonts.regular, lineHeight: 24 },

  list: {
    paddingHorizontal: 24,
    gap: 12,
  },
  card: {
    borderWidth: 1.5,
    borderRadius: BorderRadius.large,
    padding: 16,
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepLabel: {
    fontFamily: Fonts.bold,
    letterSpacing: 0.6,
  },
  questionText: {
    fontFamily: Fonts.semiBold,
    lineHeight: 20,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  chipText: { fontFamily: Fonts.regular },
  noAnswer: { fontFamily: Fonts.regular, fontStyle: "italic" },

  scrollWrapper: {
    flex: 1,
  },
  scrollFade: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  actions: {
    gap: 12,
    paddingTop: 8,
  },
  btn: {
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnText: { fontFamily: Fonts.semiBold, color: "#fff" },
  secondaryLink: {
    fontFamily: Fonts.regular,
    textAlign: "center",
  },
});
