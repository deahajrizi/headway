import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Fonts } from "@/constants/theme";
import {
  TEXT_SCALE,
  type ColorSchemePreference,
  type TextSize,
  useSettings,
} from "@/contexts/settings-context";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

// ─── Config des sections ──────────────────────────────────────────────────────

const TEXT_SIZE_OPTIONS: { value: TextSize; label: string }[] = [
  { value: "small", label: "Petit" },
  { value: "medium", label: "Normal" },
  { value: "large", label: "Grand" },
];

const COLOR_SCHEME_OPTIONS: { value: ColorSchemePreference; label: string; icon: string }[] = [
  { value: "light", label: "Clair", icon: "sunny-outline" },
  { value: "dark", label: "Sombre", icon: "moon-outline" },
  { value: "system", label: "Appareil", icon: "phone-portrait-outline" },
];

// ─── Écran paramètres ─────────────────────────────────────────────────────────

export default function ParametresScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { textSize, setTextSize, colorSchemePreference, setColorSchemePreference } = useSettings();
  const scale = useScale();

  const [showTextSizeModal, setShowTextSizeModal] = useState(false);
  const [showDisplayModal, setShowDisplayModal] = useState(false);
  const blurOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(blurOpacity, {
      toValue: showTextSizeModal || showDisplayModal ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [showTextSizeModal, showDisplayModal]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* ── En-tête ───────────────────────────────────────────── */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View>
            <Text style={[styles.title, { color: theme.text, fontSize: scale(30) }]}>Paramètres</Text>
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

        {/* ── Sections ──────────────────────────────────────────── */}
        <View style={styles.content}>

          {/* Préférences */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primaryDark, fontSize: scale(19) }]}>Préférences</Text>
            <LinearGradient
              colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.cardBorder}
            >
              <View style={[styles.card, { backgroundColor: theme.background }]}>
                <Pressable
                  onPress={() => setShowTextSizeModal(true)}
                  style={({ pressed }) => [styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }, pressed && styles.pressed]}
                >
                  <Text style={[styles.rowLabel, { color: theme.text, fontSize: scale(16) }]}>Taille du texte</Text>
                  <View style={styles.rowRight}>
                    <Text style={[styles.rowValue, { color: theme.textSecondary, fontSize: scale(14) }]}>
                      {TEXT_SIZE_OPTIONS.find(o => o.value === textSize)?.label}
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => setShowDisplayModal(true)}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <Text style={[styles.rowLabel, { color: theme.text, fontSize: scale(16) }]}>Mode d'affichage</Text>
                  <View style={styles.rowRight}>
                    <Text style={[styles.rowValue, { color: theme.textSecondary, fontSize: scale(14) }]}>
                      {COLOR_SCHEME_OPTIONS.find(o => o.value === colorSchemePreference)?.label}
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                  </View>
                </Pressable>
              </View>
            </LinearGradient>
          </View>

          {/* À propos */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primaryDark, fontSize: scale(19) }]}>À propos</Text>
            <LinearGradient
              colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.cardBorder}
            >
              <View style={[styles.card, { backgroundColor: theme.background }]}>
                <Pressable style={({ pressed }) => [styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }, pressed && styles.pressed]}>
                  <Text style={[styles.rowLabel, { color: theme.text, fontSize: scale(16) }]}>Mission de l'application</Text>
                  <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                </Pressable>
                <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                  <Text style={[styles.rowLabel, { color: theme.text, fontSize: scale(16) }]}>À propos de la créatrice</Text>
                  <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            </LinearGradient>
          </View>

          {/* Confidentialité */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primaryDark, fontSize: scale(19) }]}>Confidentialité</Text>
            <LinearGradient
              colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.cardBorder}
            >
              <View style={[styles.card, { backgroundColor: theme.background }]}>
                <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                  <Text style={[styles.rowLabel, { color: theme.text, fontSize: scale(16) }]}>Données personnelles</Text>
                  <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            </LinearGradient>
          </View>

          {/* Ressources */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.primaryDark, fontSize: scale(19) }]}>Ressources</Text>
            <LinearGradient
              colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.cardBorder}
            >
              <View style={[styles.card, { backgroundColor: theme.background }]}>
                <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                  <Text style={[styles.rowLabel, { color: theme.text, fontSize: scale(16) }]}>Ressources et informations</Text>
                  <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            </LinearGradient>
          </View>

        </View>
      </ScrollView>

      {/* ── Blur backdrop ────────────────────────────────────── */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: blurOpacity }]} pointerEvents="none">
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* ── Modal taille du texte ─────────────────────────────── */}
      <Modal visible={showTextSizeModal} transparent animationType="slide" onRequestClose={() => setShowTextSizeModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowTextSizeModal(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
            <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scale(22) }]}>Taille du texte</Text>

            {TEXT_SIZE_OPTIONS.map((option) => {
              const isActive = textSize === option.value;
              const factor = TEXT_SCALE[option.value];
              return (
                <Pressable
                  key={option.value}
                  onPress={() => { setTextSize(option.value); setShowTextSizeModal(false); }}
                  style={({ pressed }) => [styles.optionRow, { borderBottomColor: theme.border }, pressed && styles.pressed]}
                >
                  <View style={styles.optionLeft}>
                    {/* Aperçu visuel de la taille */}
                    <View style={[styles.textPreview, { backgroundColor: isActive ? theme.backgroundSelected : theme.backgroundCard }]}>
                      <Text style={{ fontSize: 16 * factor, fontFamily: Fonts.semiBold, color: isActive ? theme.gradientStart : theme.textSecondary }}>
                        Aa
                      </Text>
                    </View>
                    <Text style={[styles.optionLabel, { color: theme.text, fontSize: scale(16) }]}>{option.label}</Text>
                  </View>
                  {isActive
                    ? <Ionicons name="checkmark-circle-outline" size={22} color={theme.primary} />
                    : <View style={[styles.optionCircle, { borderColor: theme.border }]} />
                  }
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Modal mode d'affichage ────────────────────────────── */}
      <Modal visible={showDisplayModal} transparent animationType="slide" onRequestClose={() => setShowDisplayModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowDisplayModal(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
            <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scale(22) }]}>Mode d'affichage</Text>

            {COLOR_SCHEME_OPTIONS.map((option) => {
              const isActive = colorSchemePreference === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => { setColorSchemePreference(option.value); setShowDisplayModal(false); }}
                  style={({ pressed }) => [styles.optionRow, { borderBottomColor: theme.border }, pressed && styles.pressed]}
                >
                  <View style={styles.optionLeft}>
                    <View style={[styles.iconPreview, { backgroundColor: isActive ? theme.backgroundSelected : theme.backgroundCard }]}>
                      <Ionicons name={option.icon as any} size={20} color={isActive ? theme.gradientStart : theme.textSecondary} />
                    </View>
                    <Text style={[styles.optionLabel, { color: theme.text }]}>{option.label}</Text>
                  </View>
                  {isActive
                    ? <Ionicons name="checkmark-circle-outline" size={22} color={theme.primary} />
                    : <View style={[styles.optionCircle, { borderColor: theme.border }]} />
                  }
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  // ── En-tête
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: { fontFamily: Fonts.bold, marginBottom: 4 },
  titleUnderline: { height: 4, borderRadius: BorderRadius.full, width: 120 },
  emergencyBorder: { borderRadius: BorderRadius.full, padding: 2 },
  emergencyInner: {
    width: 40, height: 40,
    borderRadius: BorderRadius.full,
    alignItems: "center", justifyContent: "center",
  },

  // ── Sections
  content: { paddingHorizontal: 24, gap: 24 },
  section: { gap: 10 },
  sectionTitle: { fontFamily: Fonts.bold },

  // ── Card bordure gradient
  cardBorder: { borderRadius: BorderRadius.large, padding: 2 },
  card: { borderRadius: BorderRadius.large - 2, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  rowLabel: { fontFamily: Fonts.regular, flex: 1 },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowValue: { fontFamily: Fonts.regular },

  // ── Modaux
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: BorderRadius.large,
    borderTopRightRadius: BorderRadius.large,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
  },
  handle: {
    width: 40, height: 4,
    borderRadius: BorderRadius.full,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: { fontFamily: Fonts.bold, marginBottom: 8 },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  optionLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  textPreview: {
    width: 44, height: 44,
    borderRadius: BorderRadius.medium,
    alignItems: "center", justifyContent: "center",
  },
  iconPreview: {
    width: 44, height: 44,
    borderRadius: BorderRadius.medium,
    alignItems: "center", justifyContent: "center",
  },
  optionLabel: { fontFamily: Fonts.regular },
  optionCircle: {
    width: 22, height: 22,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },

  pressed: { opacity: 0.7 },
});