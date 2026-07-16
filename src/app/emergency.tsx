import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BorderRadius, Fonts } from "@/constants/theme";
import { useScale } from "@/hooks/use-scale";
import { useTheme } from "@/hooks/use-theme";

// ─── Types ────────────────────────────────────────────────────────────────────

type ScheduleSlot = {
  days: number[]; // 0 = dim, 1 = lun, ..., 6 = sam
  startHour: number;
  endHour: number;
};

type ContactOption = {
  label: string;
  url: string;
  icon: keyof typeof Ionicons.glyphMap;
  hours?: string;
  schedule?: ScheduleSlot[];
};

type SupportContact = {
  name: string;
  description: string;
  number: string;
  tags: string[];
  options: ContactOption[];
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Plage horaire couvrant 24h/24 et 7j/7
const ALWAYS_OPEN: ScheduleSlot[] = [
  { days: [0, 1, 2, 3, 4, 5, 6], startHour: 0, endHour: 24 },
];

function checkIsOpen(schedule: ScheduleSlot[]): boolean {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  return schedule.some(
    (s) => s.days.includes(day) && hour >= s.startHour && hour < s.endHour,
  );
}

// ─── Données des cards ──────────────────────────────────────────────────────────────────

const SUPPORT_CONTACTS: SupportContact[] = [
  {
    name: "La Main Tendue",
    description: "Écoute et soutien psychologique",
    number: "143",
    tags: ["Téléphone", "Chat en ligne", "Email"],
    options: [
      {
        label: "Téléphone",
        url: "tel:143",
        icon: "call-outline",
        hours: "24h/24 · 7j/7",
        schedule: ALWAYS_OPEN,
      },
      {
        label: "Chat en ligne",
        url: "https://www.143.ch/fr/chat-suisse-romandie/",
        icon: "chatbubble-outline",
        hours: "Lun–Sam 19h–22h · Dim 16h–22h",
        schedule: [
          { days: [1, 2, 3, 4, 5, 6], startHour: 19, endHour: 22 },
          { days: [0], startHour: 16, endHour: 22 },
        ],
      },
      {
        label: "Email",
        url: "https://www.143.ch/fr/aide-par-mail/",
        icon: "mail-outline",
        hours: "Réponse sous 48h",
        schedule: ALWAYS_OPEN,
      },
    ],
  },
  {
    name: "Pro Juventute",
    description: "Écoute et soutien, spécialisé jeunes",
    number: "147",
    tags: ["Téléphone", "WhatsApp", "Email", "Chat avec d'autres jeunes"],
    options: [
      {
        label: "Téléphone",
        url: "tel:147",
        icon: "call-outline",
        hours: "24h/24 · 7j/7",
        schedule: ALWAYS_OPEN,
      },
      {
        label: "WhatsApp",
        url: "https://wa.me/41800147000",
        icon: "logo-whatsapp",
        hours: "24h/24 · 7j/7",
        schedule: ALWAYS_OPEN,
      },
      {
        label: "Email",
        url: "mailto:conseils@147.ch",
        icon: "mail-outline",
        hours: "24h/24 · 7j/7",
        schedule: ALWAYS_OPEN,
      },
      {
        label: "Chat avec d'autres jeunes",
        url: "https://www.147.ch/fr/conseils/peer-chat/",
        icon: "people-outline",
        hours: "Lun 19h–22h",
        schedule: [{ days: [1], startHour: 19, endHour: 22 }],
      },
    ],
  },
];

const MEDICAL_EMERGENCY = {
  name: "Urgences médicales",
  description: "Centrale d'appel en cas de danger immédiat",
  number: "144",
  tags: ["Téléphone"],
};

// ─── Composant ────────────────────────────────────────────────────────────────

export default function EmergencyScreen() {
  const theme = useTheme();
  const scale = useScale();
  const insets = useSafeAreaInsets();
  const [selectedContact, setSelectedContact] = useState<SupportContact | null>(null);
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);
  const [callConfirm, setCallConfirm] = useState<{ number: string; url: string } | null>(null);
  const blurOpacity = useRef(new Animated.Value(0)).current;

  const showingModal = selectedContact !== null || showEmergencyConfirm || callConfirm !== null;
  useEffect(() => {
    Animated.timing(blurOpacity, {
      toValue: showingModal ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [showingModal]);

  const open = async (url: string) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) Linking.openURL(url);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* ── Contenu principal ─────────────────────────────── */}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête: icône coeur + bouton fermer */}
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <LinearGradient
            colors={[theme.gradientStart, theme.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.heartBorder}
          >
            <View
              style={[styles.heartInner, { backgroundColor: theme.background }]}
            >
              <MaterialCommunityIcons
                name="heart-outline"
                size={20}
                color={theme.gradientStart}
              />
            </View>
          </LinearGradient>
          <View style={[styles.headerSide, styles.headerRight]}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.title, { color: theme.text, fontSize: scale(25) }]}>
          Besoin d'aide tout de suite?
        </Text>

        {/* Cards soutien (143 / 147) — ouvrent le modal d'options */}
        {SUPPORT_CONTACTS.map((contact) => (
          <Pressable
            key={contact.number}
            onPress={() => setSelectedContact(contact)}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <LinearGradient
              colors={[`${theme.gradientEnd}80`, `${theme.gradientStart}80`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardBorder}
            >
              <View
                style={[styles.card, { backgroundColor: theme.background }]}
              >
                <View style={styles.cardHeader}>
                  <LinearGradient
                    colors={[theme.gradientStart, theme.gradientEnd]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.iconCircleBorder}
                  >
                    <View style={[styles.iconCircleInner, { backgroundColor: theme.background }]}>
                      <MaterialCommunityIcons name="heart-outline" size={18} color={theme.gradientStart} />
                    </View>
                  </LinearGradient>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardName, { color: theme.text, fontSize: scale(19) }]}>
                      {contact.name}
                    </Text>
                    <Text
                      style={[styles.cardDescription, { color: theme.text, fontSize: scale(15) }]}
                    >
                      {contact.description}
                    </Text>
                  </View>
                  <Text style={[styles.cardNumber, { color: theme.gradientStart, fontSize: scale(38) }]}>
                    {contact.number}
                  </Text>
                </View>
                <View style={styles.tags}>
                  {contact.tags.map((tag) => (
                    <View
                      key={tag}
                      style={[styles.tag, { borderColor: theme.border }]}
                    >
                      <Text style={[styles.tagText, { color: theme.text, fontSize: scale(12) }]}>
                        {tag}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </LinearGradient>
          </Pressable>
        ))}

        {/* Séparateur "ou" */}
        <View style={styles.separator}>
          <View
            style={[styles.separatorLine, { backgroundColor: theme.border }]}
          />
          <Text style={[styles.separatorText, { color: theme.text, fontSize: scale(14) }]}>ou</Text>
          <View
            style={[styles.separatorLine, { backgroundColor: theme.border }]}
          />
        </View>

        {/* Card urgences médicales (144) — ouvre la confirmation d'appel */}
        <Pressable
          onPress={() => setShowEmergencyConfirm(true)}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <LinearGradient
            colors={[`${theme.emergency}40`, `${theme.emergency}90`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardBorder}
          >
            <View style={[styles.card, { backgroundColor: theme.background }]}>
              <View style={styles.cardHeader}>
                <LinearGradient
                  colors={[`${theme.emergency}90`, `${theme.emergency}40`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.iconCircleBorder}
                >
                  <View style={[styles.iconCircleInner, { backgroundColor: theme.background }]}>
                    <Ionicons name="call-outline" size={18} color={theme.emergency} />
                  </View>
                </LinearGradient>
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardName, { color: theme.text, fontSize: scale(19) }]}>
                    {MEDICAL_EMERGENCY.name}
                  </Text>
                  <Text style={[styles.cardDescription, { color: theme.text, fontSize: scale(15) }]}>
                    {MEDICAL_EMERGENCY.description}
                  </Text>
                </View>
                <Text style={[styles.cardNumber, { color: theme.emergency, fontSize: scale(38) }]}>
                  {MEDICAL_EMERGENCY.number}
                </Text>
              </View>
              <View style={styles.tags}>
                {MEDICAL_EMERGENCY.tags.map((tag) => (
                  <View
                    key={tag}
                    style={[
                      styles.tag,
                      { borderColor: `${theme.emergency}66` },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: theme.text, fontSize: scale(12) }]}>
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </LinearGradient>
        </Pressable>
      </ScrollView>

      {/* ── Blur backdrop (animé indépendamment des modals) ── */}
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: blurOpacity }]}
        pointerEvents="none"
      >
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* ── Modal: options de contact (143 / 147) ────────── */}
      <Modal
        visible={selectedContact !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedContact(null)}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setSelectedContact(null)}
        >
          <Pressable
            style={[styles.sheet, { backgroundColor: theme.background }]}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: theme.border }]}
            />
            <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scale(22) }]}>
              {selectedContact?.name}
            </Text>
            <Text
              style={[styles.sheetDescription, { color: theme.textSecondary, fontSize: scale(15) }]}
            >
              {selectedContact?.description}
            </Text>

            {/* Options (téléphone, chat, email etc) */}
            {selectedContact?.options.map((option, index) => {
              const isOpen = option.schedule
                ? checkIsOpen(option.schedule)
                : undefined;
              return (
                <Pressable
                  key={option.label}
                  onPress={() => {
                    if (option.icon === "call-outline") {
                      setSelectedContact(null);
                      setCallConfirm({ number: selectedContact!.number, url: option.url });
                    } else {
                      setSelectedContact(null);
                      open(option.url);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.optionRow,
                    index < selectedContact.options.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.border,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons name={option.icon} size={22} color={theme.gradientStart} />
                  <View style={styles.optionLabelGroup}>
                    <View style={styles.optionLabelRow}>
                      <Text style={[styles.optionLabel, { color: theme.text, fontSize: scale(16) }]}>
                        {option.label}
                      </Text>
                      {isOpen !== undefined && (
                        <View style={styles.statusRow}>
                          <View
                            style={[
                              styles.statusDot,
                              {
                                backgroundColor: isOpen
                                  ? "#40d729"
                                  : theme.textSecondary,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.statusText,
                              {
                                color: isOpen ? "#18750a" : theme.textSecondary,
                              fontSize: scale(12),
                              },
                            ]}
                          >
                            {isOpen ? "Disponible" : "Non disponible"}
                          </Text>
                        </View>
                      )}
                    </View>
                    {option.hours && (
                      <Text
                        style={[
                          styles.optionHours,
                          { color: theme.textSecondary, fontSize: scale(13) },
                        ]}
                      >
                        {option.hours}
                      </Text>
                    )}
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={theme.textSecondary}
                  />
                </Pressable>
              );
            })}

            {/* Bouton annuler */}
            <Pressable
              onPress={() => setSelectedContact(null)}
              style={({ pressed }) => [
                styles.cancelWrapper,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={[theme.gradientStart, theme.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cancelBorder}
              >
                <View
                  style={[
                    styles.cancelInner,
                    { backgroundColor: theme.background },
                  ]}
                >
                  <Text style={[styles.cancelText, { color: theme.text, fontSize: scale(16) }]}>
                    Annuler
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Modal: confirmation appel 143 / 147 ─────────── */}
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
              onPress={() => {
                const url = callConfirm!.url;
                setCallConfirm(null);
                open(url);
              }}
              style={({ pressed }) => [styles.emergencyCallButton, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={[theme.primaryDark, theme.gradientStart]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.emergencyCallInner}
              >
                <Ionicons name="call-outline" size={18} color="#fff" />
                <Text style={[styles.emergencyCallText, { color: "#fff", fontSize: scale(16) }]}>
                  Appeler le {callConfirm?.number}
                </Text>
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
                  <Text style={[styles.cancelText, { color: theme.text, fontSize: scale(16) }]}>
                    Annuler
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Modal: confirmation appel 144 ───────────────── */}
      <Modal
        visible={showEmergencyConfirm}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEmergencyConfirm(false)}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setShowEmergencyConfirm(false)}
        >
          <Pressable
            style={[styles.sheet, { backgroundColor: theme.background }]}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: theme.border }]}
            />

            {/* Bouton d'appel */}
            <Pressable
              onPress={() => {
                setShowEmergencyConfirm(false);
                open("tel:144");
              }}
              style={({ pressed }) => [
                styles.emergencyCallButton,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.emergencyCallInner,
                  { backgroundColor: theme.emergency },
                ]}
              >
                <Ionicons name="call-outline" size={18} color="#ffffff" />
                <Text style={[styles.emergencyCallText, { fontSize: scale(16) }]}>Appeler le 144</Text>
              </View>
            </Pressable>

            {/* Bouton annuler */}
            <Pressable
              onPress={() => setShowEmergencyConfirm(false)}
              style={({ pressed }) => [
                styles.cancelWrapper,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={[theme.gradientStart, theme.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cancelBorder}
              >
                <View
                  style={[
                    styles.cancelInner,
                    { backgroundColor: theme.background },
                  ]}
                >
                  <Text style={[styles.cancelText, { color: theme.text, fontSize: scale(16) }]}>
                    Annuler
                  </Text>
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
  // ── Écran principal
  container: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    gap: 24,
    alignItems: "center",
  },

  // ── En-tête
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    alignSelf: "stretch",
  },
  headerSide: { flex: 1 },
  headerRight: { alignItems: "flex-end" },
  heartBorder: {
    borderRadius: BorderRadius.full,
    padding: 2,
  },
  heartInner: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Titre
  title: {
    fontFamily: Fonts.bold,
    marginBottom: 8,
    textAlign: "center",
  },

  // ── Cards contacts
  cardBorder: {
    borderRadius: BorderRadius.large,
    padding: 2,
    width: 350,
  },
  card: {
    borderRadius: BorderRadius.large - 2,
    padding: 15,
    gap: 20,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleBorder: {
    borderRadius: BorderRadius.full,
    padding: 1.5,
  },
  iconCircleInner: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: { flex: 1, gap: 4 },
  cardName: {
    fontFamily: Fonts.bold,
    flexShrink: 1,
  },
  cardDescription: {
    fontFamily: Fonts.regular,
    lineHeight: 20,
  },
  cardNumber: {
    fontFamily: Fonts.extraBold,
    paddingTop: 20,
  },

  // ── Tags
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    alignSelf: "center",
  },
  tag: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  tagText: {
    fontFamily: Fonts.regular,
  },

  // ── Séparateur "ou"
  separator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    alignSelf: "center",
    width: 200,
  },
  separatorLine: { flex: 1, height: 1 },
  separatorText: {
    fontFamily: Fonts.regular,
  },

  pressed: { opacity: 0.7 },

  // ── Modal (143 & 147)
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: BorderRadius.large,
    borderTopRightRadius: BorderRadius.large,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
    gap: 4,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: BorderRadius.full,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: Fonts.bold,
    marginBottom: 2,
  },
  sheetDescription: {
    fontFamily: Fonts.regular,
    marginBottom: 8,
  },

  // ── Options de contact
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 18,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLabelGroup: { flex: 1 },
  optionLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 8,
    rowGap: 1,
  },
  optionLabel: {
    fontFamily: Fonts.semiBold,
  },
  optionHours: {
    fontFamily: Fonts.regular,
    marginTop: 4,
  },

  // ── Badge disponibilité
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontFamily: Fonts.regular,
  },

  // ── Bouton Annuler
  cancelWrapper: {
    marginTop: 8,
    alignSelf: "stretch",
  },
  cancelBorder: {
    borderRadius: BorderRadius.full,
    padding: 1.5,
  },
  cancelInner: {
    borderRadius: BorderRadius.full,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelText: {
    fontFamily: Fonts.semiBold,
  },

  // ── Bouton Appeler le 144
  emergencyCallButton: {
    alignSelf: "stretch",
    marginTop: 8,
  },
  emergencyCallInner: {
    borderRadius: BorderRadius.full,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emergencyCallText: {
    color: "#ffffff",
    fontFamily: Fonts.semiBold,
  },
});
