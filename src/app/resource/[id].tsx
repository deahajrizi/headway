import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { supabase } from "@/config/supabase";
import { BorderRadius, Fonts } from "@/constants/theme";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

// ─── Types ────────────────────────────────────────────────────────────────────

type Step = {
  title: string;
  description?: string;
  items?: string[];
};

type Resource = {
  id: string;
  name: string;
  short_description: string | null;
  description: string | null;
  services: string[];
  themes: string[];
  access: string[];
  tags: string[];
  detailed_services: string[];
  steps: Step[] | null;
  address: string | null;
  transport: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  hours: string | null;
  wait_time_days: number | null;
  wait_time_note: string | null;
  is_emergency: boolean | null;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const open = (url: string) => Linking.canOpenURL(url).then((ok) => ok && Linking.openURL(url));
const domain = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];

// ─── Écran détail ─────────────────────────────────────────────────────────────

export default function ResourceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const scale = useScale();
  const insets = useSafeAreaInsets();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [callConfirm, setCallConfirm] = useState<string | null>(null);
  const blurOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(blurOpacity, {
      toValue: callConfirm !== null ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [callConfirm]);

  useEffect(() => {
    supabase
      .from("resources")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) setResource(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  if (!resource) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Ressource introuvable.</Text>
      </View>
    );
  }

  const hasContact = resource.hours || resource.address || resource.transport
    || resource.phone || resource.email || resource.website
    || resource.wait_time_days || resource.wait_time_note;

  const displayChips = [
    ...(resource.services ?? []),
    ...(resource.access ?? []),
    ...(resource.tags ?? []),
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        {/* ── Hero header plein écran ───────────────────────── */}
        <LinearGradient
          colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.hero, { paddingTop: insets.top + 56 }]}
        >
          {/* Bouton retour absolu sur le hero */}
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              { top: insets.top + 8 },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="chevron-back" size={26} color={theme.textSecondary} />
          </Pressable>
          <Text
            style={[styles.name, { color: theme.text, fontSize: scale(25) }]}
          >
            {resource.name}
          </Text>

          {/* Underline dégradé sous le nom */}
          <LinearGradient
            colors={[theme.gradientStart, `${theme.gradientEnd}33`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nameUnderline}
          />

          {/* Tags */}
          {displayChips.length > 0 && (
            <View style={styles.tags}>
              {displayChips.map((tag) => {
                const highlighted = tag === "18-25 ans";
                return highlighted ? (
                  <LinearGradient
                    key={tag}
                    colors={[
                      `${theme.gradientStart}99`,
                      `${theme.gradientEnd}99`,
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.tagGradient,
                      { borderColor: theme.gradientStart },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        { color: theme.text, fontSize: scale(15) },
                      ]}
                    >
                      {tag}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View
                    key={tag}
                    style={[
                      styles.tagLight,
                      {
                        backgroundColor: theme.background,
                        borderColor: theme.gradientStart,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        { color: theme.text, fontSize: scale(15) },
                      ]}
                    >
                      {tag}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </LinearGradient>

        <View style={styles.body}>
          {/* ── Description ──────────────────────────────────── */}
          {resource.description && (
            <Text
              style={[
                styles.description,
                { color: theme.text, fontSize: scale(16) },
              ]}
            >
              {resource.description}
            </Text>
          )}

          {/* ── Étapes ───────────────────────────────────────── */}
          {resource.steps && resource.steps.length > 0 && (
            <View style={styles.section}>
              {resource.steps.map((step, i) => (
                <View key={i} style={styles.step}>
                  <Text
                    style={[
                      styles.stepTitle,
                      { color: theme.primaryDark, fontSize: scale(18) },
                    ]}
                  >
                    {step.title}
                  </Text>
                  {step.description && (
                    <Text
                      style={[
                        styles.stepDescription,
                        { color: theme.text, fontSize: scale(16) },
                      ]}
                    >
                      {step.description}
                    </Text>
                  )}
                  {step.items?.map((item, j) => (
                    <View key={j} style={styles.stepItem}>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={18}
                        color={theme.gradientStart}
                      />
                      <Text
                        style={[
                          styles.stepItemText,
                          { color: theme.text, fontSize: scale(15) },
                        ]}
                      >
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          )}

          {/* ── Services ─────────────────────────────────────── */}
          {resource.detailed_services?.length > 0 && (
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: theme.primaryDark, fontSize: scale(18) },
                ]}
              >
                Services
              </Text>
              {resource.detailed_services.map((service) => (
                <View key={service} style={styles.stepItem}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color={theme.gradientStart}
                  />
                  <Text
                    style={[
                      styles.stepItemText,
                      { color: theme.primaryDark, fontSize: scale(16) },
                    ]}
                  >
                    {service}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Infos pratiques & contact ─────────────────────── */}
          {hasContact && (
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: theme.primaryDark, fontSize: scale(18) },
                ]}
              >
                Infos pratiques
              </Text>
              <View style={styles.chips}>
                  {resource.hours && (
                    <View style={[styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }]}>
                      <Ionicons name="time-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>{resource.hours}</Text>
                    </View>
                  )}

                  {(resource.wait_time_days || resource.wait_time_note) && (
                    <View style={[styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }]}>
                      <Ionicons name="hourglass-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>
                        {resource.wait_time_days ? `~${resource.wait_time_days} jours` : resource.wait_time_note}
                      </Text>
                    </View>
                  )}

                  {resource.phone && (
                    <Pressable
                      onPress={() => setCallConfirm(resource.phone)}
                      style={({ pressed }) => [styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }, pressed && styles.pressed]}
                    >
                      <Ionicons name="call-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>{resource.phone}</Text>
                    </Pressable>
                  )}

                  {resource.email && (
                    <Pressable
                      onPress={() => open(`mailto:${resource.email}`)}
                      style={({ pressed }) => [styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }, pressed && styles.pressed]}
                    >
                      <Ionicons name="mail-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>{resource.email}</Text>
                    </Pressable>
                  )}

                  {resource.address && (
                    <Pressable
                      onPress={() => open(`maps:?q=${encodeURIComponent(resource.address!)}`)}
                      style={({ pressed }) => [styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }, pressed && styles.pressed]}
                    >
                      <Ionicons name="location-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>{resource.address}</Text>
                    </Pressable>
                  )}

                  {resource.transport && (
                    <View style={[styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }]}>
                      <Ionicons name="bus-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>{resource.transport}</Text>
                    </View>
                  )}

                  {resource.website && (
                    <Pressable
                      onPress={() => open(resource.website!)}
                      style={({ pressed }) => [styles.chip, { borderColor: theme.border, backgroundColor: theme.backgroundCard }, pressed && styles.pressed]}
                    >
                      <Ionicons name="globe-outline" size={15} color={theme.primaryDark} />
                      <Text style={[styles.chipText, { color: theme.primaryDark, fontSize: scale(15) }]}>{domain(resource.website)}</Text>
                    </Pressable>
                  )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: blurOpacity }]}
        pointerEvents="none"
      >
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Modal
        visible={callConfirm !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setCallConfirm(null)}
      >
        <Pressable style={styles.overlay} onPress={() => setCallConfirm(null)}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={[styles.sheetHandle, { backgroundColor: theme.border }]} />
            <Pressable
              onPress={() => { open(`tel:${callConfirm}`); setCallConfirm(null); }}
              style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={[theme.primaryDark, theme.gradientStart]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.callInner}
              >
                <Ionicons name="call-outline" size={18} color="#fff" />
                <Text style={[styles.callText, { fontSize: scale(16) }]}>Appeler le {callConfirm}</Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={() => setCallConfirm(null)}
              style={({ pressed }) => [styles.cancelWrapper, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={[theme.gradientStart, theme.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cancelBorder}
              >
                <View style={[styles.cancelInner, { backgroundColor: theme.background }]}>
                  <Text style={[styles.cancelText, { color: theme.text, fontSize: scale(16) }]}>Annuler</Text>
                </View>
              </LinearGradient>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },

  // ── Hero header
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    gap: 12,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
  },
  backButton: {
    position: "absolute",
    left: 16,
    zIndex: 10,
  },
  name: {
    fontFamily: Fonts.bold,
  },
  nameUnderline: {
    height: 3,
    borderRadius: BorderRadius.full,
    width: 110,
    marginTop: -4,
  },

  // ── Tags
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 4,
  },
  tagLight: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  tagGradient: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  tagText: {
    fontFamily: Fonts.semiBold,
  },

  // ── Corps
  body: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 28,
  },
  description: {
    fontFamily: Fonts.regular,
    lineHeight: 24,
  },

  // ── Sections
  section: { gap: 12 },
  sectionTitle: {
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },

  // ── Étapes
  step: { gap: 8 },
  stepTitle: {
    fontFamily: Fonts.bold,
  },
  stepDescription: {
    fontFamily: Fonts.regular,
    lineHeight: 22,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  stepItemText: {
    flex: 1,
    fontFamily: Fonts.regular,
    lineHeight: 22,
  },

  // ── Infos pratiques chips
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
    maxWidth: "100%",
  },
  chipText: {
    fontFamily: Fonts.regular,
    flex: 1,
  },

  pressed: { opacity: 0.7 },

  // ── Modal confirmation appel
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: BorderRadius.large,
    borderTopRightRadius: BorderRadius.large,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
    gap: 12,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: BorderRadius.full,
    alignSelf: "center",
    marginBottom: 8,
  },
  callButton: { alignSelf: "stretch" },
  callInner: {
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  callText: { color: "#fff", fontFamily: Fonts.semiBold },
  cancelWrapper: { alignSelf: "stretch" },
  cancelBorder: { borderRadius: BorderRadius.full, padding: 1.5 },
  cancelInner: {
    borderRadius: BorderRadius.full,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelText: { fontFamily: Fonts.semiBold },
});