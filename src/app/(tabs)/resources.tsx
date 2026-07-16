import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { supabase } from "@/config/supabase";
import { BorderRadius, Fonts } from "@/constants/theme";
import { computeFilters, useQuestionnaire } from "@/contexts/questionnaire-context";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

// ─── Types ────────────────────────────────────────────────────────────────────

type Resource = {
  id: string;
  name: string;
  short_description: string | null;
  services: string[];
  themes: string[];
  access: string[];
  tags: string[];
  detailed_services: string[];
  phone: string | null;
  is_emergency: boolean | null;
};

// ─── Config des filtres ───────────────────────────────────────────────────────

const FILTER_GROUPS = [
  {
    label: "Thématique",
    color: "gradientEnd" as const,
    options: [
      "Anxiété & stress",
      "Mal-être & dépression",
      "Manque de motivation",
      "Isolement",
      "Crise psychique",
      "Difficultés scolaires & professionnelles",
      "Troubles psychiques débutants",
    ],
  },
  {
    label: "Type d'aide",
    color: "gradientStart" as const,
    options: [
      "Urgence",
      "Écoute & soutien",
      "Suivi & accompagnement",
      "Orientation vers un professionnel",
      "Information & prévention",
      "Réinsertion",
    ],
  },
  {
    label: "Accès",
    color: "gradientEnd" as const,
    options: ["En ligne", "Téléphone", "Présentiel", "À domicile"],
  },
];

const THEME_OPTIONS = new Set(FILTER_GROUPS[0].options);
const SERVICE_OPTIONS = new Set(FILTER_GROUPS[1].options);
const ACCESS_OPTIONS = new Set(FILTER_GROUPS[2].options);

// ─── Écran principal ──────────────────────────────────────────────────────────

export default function RessourcesScreen() {
  const theme = useTheme();
  const scale = useScale();
  const insets = useSafeAreaInsets();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const blurOpacity = useRef(new Animated.Value(0)).current;
  const lastFiltersActiveRef = useRef(false);

  const { answers, filtersActive, dismissFilters } = useQuestionnaire();
  const questionnaireThemes = filtersActive ? computeFilters(answers).themes : [];

  useEffect(() => {
    Animated.timing(blurOpacity, {
      toValue: showModal ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [showModal]);

  // Quand filtersActive passe à true, pré-applique services + accès dans les filtres visibles
  useEffect(() => {
    if (filtersActive && !lastFiltersActiveRef.current) {
      const filters = computeFilters(answers);
      setActiveFilters([...filters.services, ...filters.access]);
    }
    lastFiltersActiveRef.current = filtersActive;
  }, [filtersActive]);

  useEffect(() => {
    supabase
      .from("resources")
      .select(
        "id, name, short_description, services, themes, access, tags, detailed_services, phone, is_emergency",
      )
      .order("is_emergency", { ascending: false })
      .order("name")
      .then(({ data }) => {
        if (data) setResources(data);
        setLoading(false);
      });
  }, []);

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter],
    );
  };

  // AND entre groupes (accès ET thématique ET type), OR au sein d'un groupe
  // questionnaireThemes = filtre thématique caché venant du questionnaire
  const searchFiltered = searchQuery.trim() === ""
    ? resources
    : resources.filter((r) =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.short_description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
      );

  const baseResources = searchQuery.trim() !== "" ? searchFiltered : resources;

  const filtered =
    activeFilters.length === 0 && questionnaireThemes.length === 0
      ? baseResources
      : baseResources.filter((r) => {
          const activeAccess = activeFilters.filter((f) => ACCESS_OPTIONS.has(f));
          const activeServices = activeFilters.filter((f) => SERVICE_OPTIONS.has(f));
          const allActiveThemes = [
            ...activeFilters.filter((f) => THEME_OPTIONS.has(f)),
            ...questionnaireThemes,
          ];
          const matchesAccess =
            activeAccess.length === 0 || activeAccess.some((f) => r.access.includes(f));
          const matchesThemes =
            allActiveThemes.length === 0 || allActiveThemes.some((f) => r.themes.includes(f));
          const matchesServices =
            activeServices.length === 0 || activeServices.some((f) => r.services.includes(f));
          return matchesAccess && matchesThemes && matchesServices;
        });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* ── En-tête: titre + bouton urgence ──────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text
            style={[styles.title, { color: theme.text, fontSize: scale(30) }]}
          >
            Ressources
          </Text>
          <LinearGradient
            colors={[theme.gradientStart, `${theme.gradientEnd}00`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.titleUnderline}
          />
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => { setShowSearch((v) => !v); setSearchQuery(""); }}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <View style={[styles.searchCircle, { borderColor: showSearch ? theme.gradientStart : theme.border, backgroundColor: theme.background }]}>
              <MaterialCommunityIcons name="magnify" size={18} color={theme.primaryDark} />
            </View>
          </Pressable>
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
      </View>

      {/* ── Barre de recherche ────────────────────────────────── */}
      {showSearch && (
        <View style={[styles.searchBar, { borderColor: theme.border, backgroundColor: theme.backgroundCard }]}>
          <MaterialCommunityIcons name="magnify" size={18} color={theme.textSecondary} />
          <TextInput
            autoFocus
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher une ressource..."
            placeholderTextColor={theme.textSecondary}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={16} color={theme.textSecondary} />
            </Pressable>
          )}
        </View>
      )}

      {/* ── Barre de filtres: bouton + chips des filtres actifs ── */}
      <View style={styles.filtersWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          <Pressable
            onPress={() => setShowModal(true)}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <LinearGradient
              colors={[theme.gradientStart, theme.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.filterButton,
                { borderColor: theme.gradientStart },
              ]}
            >
              <Text style={[styles.filterButtonText, { fontSize: scale(15) }]}>
                Filtres
              </Text>
            </LinearGradient>
          </Pressable>

          {questionnaireThemes.length > 0 && (
            <Pressable
              onPress={dismissFilters}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <LinearGradient
                colors={[`${theme.gradientStart}30`, `${theme.gradientEnd}30`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.questionnaireChip, { borderColor: theme.gradientStart }]}
              >
                <Ionicons name="document-text-outline" size={13} color={theme.primaryDark} />
                <Text style={[styles.activeChipText, { color: theme.primaryDark, fontSize: scale(13) }]}>
                  Questionnaire
                </Text>
                <Ionicons name="close" size={13} color={theme.gradientStart} />
              </LinearGradient>
            </Pressable>
          )}

          {activeFilters.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => toggleFilter(filter)}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <View style={[styles.activeChip, { borderColor: theme.primary }]}>
                <Text
                  style={[
                    styles.activeChipText,
                    { color: theme.text, fontSize: scale(13) },
                  ]}
                  numberOfLines={1}
                >
                  {filter}
                </Text>
                <Ionicons name="close" size={14} color={theme.textSecondary} />
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* ── Liste des ressources ──────────────────────────────── */}
      {loading ? (
        <ActivityIndicator style={styles.loader} color={theme.primary} />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {filtered.map((resource, index) => (
            <ResourceCard key={resource.id} resource={resource} index={index} />
          ))}
        </ScrollView>
      )}

      {/* ── Blur backdrop ────────────────────────────────────── */}
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: blurOpacity }]}
        pointerEvents="none"
      >
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* ── Modal: sélection des filtres ─────────────────────── */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setShowModal(false)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: theme.background }]}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: theme.border }]}
            />
            <View style={styles.sheetHeader}>
              <Text
                style={[
                  styles.sheetTitle,
                  { color: theme.text, fontSize: scale(22) },
                ]}
              >
                Filtres
              </Text>
              <Pressable
                onPress={() => setShowModal(false)}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.sheetScroll}
            >
              <View style={styles.filterGrid}>
                {/* Type d'aide — colonne gauche (plus large) */}
                <View style={[styles.filterColumn, { flex: 1.4 }]}>
                  <Text
                    style={[
                      styles.filterGroupLabel,
                      { color: theme.primaryDark, fontSize: scale(14) },
                    ]}
                  >
                    TYPE D'AIDE
                  </Text>
                  {FILTER_GROUPS[1].options.map((option) => {
                    const isActive = activeFilters.includes(option);
                    return (
                      <Pressable
                        key={option}
                        onPress={() => toggleFilter(option)}
                        style={({ pressed }) => [
                          styles.columnItem,
                          { borderBottomColor: theme.border },
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.columnItemText,
                            {
                              color: isActive ? theme.primary : theme.text,
                              fontFamily: isActive
                                ? Fonts.semiBold
                                : Fonts.regular,
                              fontSize: scale(15),
                            },
                          ]}
                        >
                          {option}
                        </Text>
                        {isActive ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={theme.primary}
                          />
                        ) : (
                          <View
                            style={[
                              styles.itemCircle,
                              { borderColor: theme.border },
                            ]}
                          />
                        )}
                      </Pressable>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.columnDivider,
                    { backgroundColor: theme.border },
                  ]}
                />

                {/* Accès — colonne droite */}
                <View style={styles.filterColumn}>
                  <Text
                    style={[
                      styles.filterGroupLabel,
                      { color: theme.primaryDark, fontSize: scale(14) },
                    ]}
                  >
                    ACCÈS
                  </Text>
                  {FILTER_GROUPS[2].options.map((option) => {
                    const isActive = activeFilters.includes(option);
                    return (
                      <Pressable
                        key={option}
                        onPress={() => toggleFilter(option)}
                        style={({ pressed }) => [
                          styles.columnItem,
                          { borderBottomColor: theme.border },
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.columnItemText,
                            {
                              color: isActive ? theme.primary : theme.text,
                              fontFamily: isActive
                                ? Fonts.semiBold
                                : Fonts.regular,
                              fontSize: scale(15),
                            },
                          ]}
                        >
                          {option}
                        </Text>
                        {isActive ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={theme.primary}
                          />
                        ) : (
                          <View
                            style={[
                              styles.itemCircle,
                              { borderColor: theme.border },
                            ]}
                          />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            {questionnaireThemes.length > 0 && (
              <Pressable
                onPress={() => {
                  dismissFilters();
                  setShowModal(false);
                }}
                style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
              >
                <Text style={[styles.resetText, { color: theme.gradientStart, fontSize: scale(14) }]}>
                  Enlever les filtres du questionnaire
                </Text>
              </Pressable>
            )}

            {activeFilters.length > 0 && (
              <Pressable
                onPress={() => {
                  setActiveFilters([]);
                  setShowModal(false);
                }}
                style={({ pressed }) => [
                  styles.resetButton,
                  questionnaireThemes.length > 0 && { paddingTop: 8 },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.resetText,
                    { color: theme.textSecondary, fontSize: scale(14) },
                  ]}
                >
                  Réinitialiser les filtres
                </Text>
              </Pressable>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// ─── Contenu d'une carte ──────────────────────────────────────────────────────

function CardContent({
  resource,
  theme,
  isGradient,
}: {
  resource: Resource;
  theme: ReturnType<typeof useTheme>;
  isGradient: boolean;
}) {
  const scale = useScale();
  const displayChips = [
    ...(resource.services ?? []),
    ...(resource.access ?? []),
    ...(resource.tags ?? []),
  ];

  return (
    <>
      <Text
        style={[styles.cardName, { color: theme.text, fontSize: scale(20) }]}
      >
        {resource.name}
      </Text>

      <LinearGradient
        colors={[theme.gradientStart, `${theme.gradientEnd}33`]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.cardUnderline}
      />

      {resource.short_description && (
        <Text
          style={[
            styles.cardDescription,
            { color: theme.text, fontSize: scale(16) },
          ]}
        >
          {resource.short_description}
        </Text>
      )}

      {displayChips.length > 0 && (
        <View style={styles.tags}>
          {displayChips.map((tag) => {
            const isHighlighted = tag === "18-25 ans";
            const useGradientStyle = isGradient
              ? isHighlighted
              : !isHighlighted;

            if (useGradientStyle) {
              return (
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
              );
            }
            return (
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

      {resource.detailed_services?.length > 0 && (
        <View style={styles.services}>
          {resource.detailed_services.map((service) => (
            <View key={service} style={styles.serviceRow}>
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={theme.textSecondary}
              />
              <Text
                style={[
                  styles.serviceText,
                  { color: theme.text, fontSize: scale(15) },
                ]}
              >
                {service}
              </Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

// ─── Carte ressource (alternance gradient / outline) ──────────────────────────

function ResourceCard({
  resource,
  index,
}: {
  resource: Resource;
  index: number;
}) {
  const theme = useTheme();
  const isGradient = index % 2 === 0;

  return (
    <Pressable
      onPress={() => router.push(`/resource/${resource.id}`)}
      style={({ pressed }) => [styles.cardShadow, pressed && styles.pressed]}
    >
      {isGradient ? (
        <LinearGradient
          colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.cardBorderRadius, styles.cardWhiteBorder]}
        >
          <View style={styles.card}>
            <CardContent
              resource={resource}
              theme={theme}
              isGradient={isGradient}
            />
          </View>
        </LinearGradient>
      ) : (
        <LinearGradient
          colors={[`${theme.gradientStart}80`, `${theme.gradientEnd}80`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardBorder}
        >
          <View style={[styles.card, { backgroundColor: theme.background }]}>
            <CardContent
              resource={resource}
              theme={theme}
              isGradient={isGradient}
            />
          </View>
        </LinearGradient>
      )}
    </Pressable>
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
    paddingBottom: 12,
  },
  title: {
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  titleUnderline: {
    height: 4,
    borderRadius: BorderRadius.full,
    width: 120,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchCircle: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  emergencyBorder: {
    borderRadius: BorderRadius.full,
    padding: 2,
  },
  emergencyInner: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 24,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 15,
    padding: 0,
  },

  // ── Barre de filtres
  filtersWrapper: { height: 52, marginBottom: 12 },
  filtersContent: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  filterButton: {
    height: 36,
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  filterButtonText: {
    fontFamily: Fonts.semiBold,
  },
  activeChip: {
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
  },
  questionnaireChip: {
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1.5,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
  },
  activeChipText: {
    fontFamily: Fonts.semiBold,
    maxWidth: 160,
  },

  // ── Liste
  loader: { flex: 1 },
  list: {
    paddingHorizontal: 24,
    gap: 16,
  },

  // ── Cards
  cardShadow: {
    borderRadius: BorderRadius.large,
    shadowColor: "#8D71E2",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.55,
    shadowRadius: 3.2,
    elevation: 5,
  },
  cardBorder: {
    borderRadius: BorderRadius.large,
    padding: 2,
  },
  cardBorderRadius: {
    borderRadius: BorderRadius.large,
  },
  cardWhiteBorder: {
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  card: {
    borderRadius: BorderRadius.large - 2,
    paddingVertical: 20,
    paddingHorizontal: 16,
    gap: 12,
  },
  cardName: {
    fontFamily: Fonts.bold,
  },
  cardDescription: {
    fontFamily: Fonts.regular,
    lineHeight: 20,
    marginTop: 4,
  },
  cardUnderline: {
    height: 3,
    borderRadius: BorderRadius.full,
    width: 110,
    marginTop: -4,
  },

  // ── Tags / chips sur les cartes
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  tagLight: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  tagGradient: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  tagText: {
    fontFamily: Fonts.semiBold,
  },

  // ── Services sur les cartes
  services: { gap: 6 },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
    width: "100%",
  },
  serviceText: {
    fontFamily: Fonts.regular,
    flex: 1,
    flexWrap: "wrap",
  },

  pressed: { opacity: 0.7 },

  // ── Modal filtres
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: BorderRadius.large,
    borderTopRightRadius: BorderRadius.large,
    paddingHorizontal: 24,
    paddingBottom: 36,
    paddingTop: 12,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: BorderRadius.full,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: Fonts.bold,
  },

  sheetScroll: {
    flexShrink: 1,
  },
  filterGrid: {
    flexDirection: "row",
  },
  filterColumn: {
    flex: 1,
  },
  filterHalfWidth: {
    width: "50%",
  },
  columnDivider: {
    width: 1,
    marginHorizontal: 12,
    marginTop: 28,
  },
  sectionDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 16,
  },
  filterGroupLabel: {
    fontFamily: Fonts.bold,
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  filterGroupSpacing: {
    marginTop: 20,
  },
  columnItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  columnItemText: {
    flex: 1,
    marginRight: 6,
  },
  itemCircle: {
    width: 18,
    height: 18,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },

  resetButton: {
    alignItems: "center",
    paddingTop: 20,
  },
  resetText: {
    fontFamily: Fonts.regular,
  },
});
