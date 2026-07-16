import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { supabase } from "@/config/supabase";
import { BorderRadius, Fonts } from "@/constants/theme";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

// ─── Types ────────────────────────────────────────────────────────────────────

type Source = { label: string; url: string };

type FaqItem = {
  id: string;
  category: string;
  category_order: number;
  question: string;
  answer: string;
  order: number;
  sources: Source[] | null;
};

type CategoryGroup = {
  title: string;
  categoryOrder: number;
  items: FaqItem[];
};

// ─── Écran ────────────────────────────────────────────────────────────────────

export default function InfoScreen() {
  const theme = useTheme();
  const scale = useScale();
  const insets = useSafeAreaInsets();
  const [categories, setCategories] = useState<CategoryGroup[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("faq")
      .select("*")
      .order("category_order")
      .order("order")
      .then(({ data }) => {
        if (!data) return;
        const map = new Map<string, CategoryGroup>();
        for (const item of data) {
          if (!map.has(item.category)) {
            map.set(item.category, {
              title: item.category,
              categoryOrder: item.category_order ?? 0,
              items: [],
            });
          }
          map.get(item.category)!.items.push(item);
        }
        setCategories(Array.from(map.values()));
      });
  }, []);

  const toggle = (id: string) =>
    setExpanded((prev) => (prev === id ? null : id));

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* ── En-tête ──────────────────────────────────────── */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={styles.titleWrap}>
            <Text style={[styles.title, { color: theme.text, fontSize: scale(28) }]}>
              Questions fréquentes
            </Text>
            <LinearGradient
              colors={[theme.gradientStart, `${theme.gradientEnd}00`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.titleUnderline}
            />
          </View>
          <Pressable
            onPress={() => router.push("/emergency")}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <LinearGradient
              colors={[theme.gradientStart, theme.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.emergencyBorder}
            >
              <View style={[styles.emergencyInner, { backgroundColor: theme.background }]}>
                <MaterialCommunityIcons name="heart-outline" size={18} color={theme.gradientStart} />
              </View>
            </LinearGradient>
          </Pressable>
        </View>

        {/* ── Catégories ───────────────────────────────────── */}
        {categories.map((cat, catIndex) => {
          const isColored = catIndex % 2 === 0;
          return (
            <View key={cat.title} style={styles.category}>
              <Text style={[styles.categoryTitle, { color: theme.primaryDark, fontSize: scale(19) }]}>
                {cat.title}
              </Text>
              <View style={styles.questions}>
                {cat.items.map((item) => {
                  const isOpen = expanded === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => toggle(item.id)}
                      style={({ pressed }) => [styles.cardShadow, pressed && styles.pressed]}
                    >
                      <LinearGradient
                        colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={isColored ? [styles.cardBorderRadius, styles.cardWhiteBorder] : styles.cardBorder}
                      >
                        <View style={[styles.card, !isColored && { backgroundColor: theme.background }]}>
                        {/* Question */}
                        <View style={styles.cardHeader}>
                          <Text style={[styles.question, { color: theme.text, fontSize: scale(16) }]}>
                            {item.question}
                          </Text>
                          <Ionicons
                            name={isOpen ? "chevron-up" : "chevron-forward"}
                            size={18}
                            color={theme.textSecondary}
                          />
                        </View>

                        {/* Réponse */}
                        {isOpen && (
                          <View style={styles.answerWrap}>
                            <View style={[styles.divider, { backgroundColor: theme.border }]} />
                            <Text
                              style={[
                                styles.answer,
                                { color: theme.text, fontSize: scale(15), lineHeight: scale(15) * 1.65 },
                              ]}
                            >
                              {item.answer}
                            </Text>

                            {/* Sources */}
                            {item.sources && item.sources.length > 0 && (
                              <View style={styles.sources}>
                                {item.sources.map((source, i) => (
                                  <Pressable
                                    key={i}
                                    onPress={() => Linking.openURL(source.url)}
                                    style={({ pressed }) => [styles.sourceRow, pressed && styles.pressed]}
                                  >
                                    <Ionicons name="link-outline" size={13} color={theme.textSecondary} />
                                    <Text
                                      style={[styles.sourceText, { color: theme.textSecondary, fontSize: scale(13) }]}
                                    >
                                      {source.label}
                                    </Text>
                                  </Pressable>
                                ))}
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    </LinearGradient>
                  </Pressable>
                );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, gap: 16 },

  // ── En-tête
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",

  },
  titleWrap: { flexShrink: 1, marginRight: 12 },
  title: { fontFamily: Fonts.bold, marginBottom: 4 },
  titleUnderline: { height: 4, borderRadius: BorderRadius.full, width: 120 },
  emergencyBorder: { borderRadius: BorderRadius.full, padding: 2 },
  emergencyInner: {
    width: 40, height: 40,
    borderRadius: BorderRadius.full,
    alignItems: "center", justifyContent: "center",
  },

  // ── Catégorie
  category: { gap: 12 },
  categoryTitle: { fontFamily: Fonts.bold },
  questions: { gap: 10 },

  // ── Card
  cardShadow: {
    borderRadius: BorderRadius.large,
  },
  cardBorder: { borderRadius: BorderRadius.large, padding: 2 },
  cardBorderRadius: { borderRadius: BorderRadius.large },
  cardWhiteBorder: { borderWidth: 1, borderColor: "#FFFFFF" },
  card: { borderRadius: BorderRadius.large - 2, paddingVertical: 20, paddingHorizontal: 16 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  question: { fontFamily: Fonts.regular, flex: 1 },

  // ── Réponse
  answerWrap: { gap: 12, marginTop: 12 },
  divider: { height: 1 },
  answer: { fontFamily: Fonts.semiBold },

  // ── Sources
  sources: { gap: 6, marginTop: 4 },
  sourceRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sourceText: { fontFamily: Fonts.regular, flex: 1 },

  pressed: { opacity: 0.7 },
});
