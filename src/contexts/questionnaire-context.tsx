import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type QuestionOption = {
  text: string;
  themes?: string[];
  services?: string[];
  access?: string[];
  isEmergency?: boolean;
};

export type Question = {
  label: string;
  question: string;
  options: QuestionOption[];
  multiple?: boolean;
};

type Answers = Record<number, string[]>;

export type ComputedFilters = {
  isEmergency: boolean;
  themes: string[];
  services: string[];
  access: string[];
};

// ─── Questions ────────────────────────────────────────────────────────────────

export const QUESTIONS: Question[] = [
  {
    label: "CHOIX UNIQUE",
    question: "Te sens-tu actuellement en situation de crise ou de danger?",
    options: [
      { text: "Oui, j'ai besoin d'aide maintenant", isEmergency: true },
      { text: "Non, mais j'ai du mal en ce moment" },
      { text: "Non, je cherche juste de l'aide" },
    ],
  },
  {
    label: "CHOIX MULTIPLES",
    question: "Parmi ces situations, laquelle te parle le plus?",
    multiple: true,
    options: [
      { text: "Je me sens anxieux·se ou stressé·e", themes: ["Anxiété & stress"] },
      { text: "J'ai pas d'énergie ou de motivation", themes: ["Mal-être & dépression", "Manque de motivation"] },
      { text: "J'ai du mal à me projeter dans l'avenir", themes: ["Crise psychique", "Troubles psychiques débutants"] },
      { text: "Je me sens seul·e ou isolé·e", themes: ["Isolement"] },
      { text: "J'ai des difficultés dans mes études ou mon travail", themes: ["Difficultés scolaires & professionnelles"] },
      { text: "Je traverse une période difficile", themes: ["Mal-être & dépression"] },
      { text: "Je sais pas", themes: [] },
    ],
  },
  {
    label: "CHOIX UNIQUE",
    question: "Depuis combien de temps tu traverses ça?",
    options: [
      { text: "Quelques jours", services: ["Écoute & soutien"] },
      { text: "Quelques semaines", services: ["Écoute & soutien", "Information & prévention"] },
      { text: "Plusieurs mois", services: ["Écoute & soutien", "Suivi & accompagnement"] },
      { text: "Plus d'un an", services: ["Écoute & soutien", "Suivi & accompagnement", "Réinsertion"] },
    ],
  },
  {
    label: "CHOIX UNIQUE",
    question: "As-tu déjà un suivi ou une prise en charge en cours?",
    options: [
      { text: "Oui", services: [] },
      { text: "Oui, mais j'ai peut-être besoin d'autre chose", services: ["Orientation vers un professionnel", "Suivi & accompagnement"] },
      { text: "Non, et je veux trouver quelqu'un", services: ["Orientation vers un professionnel"] },
      { text: "Non, et je sais pas où commencer", services: ["Information & prévention", "Orientation vers un professionnel", "Écoute & soutien"] },
    ],
  },
  {
    label: "CHOIX MULTIPLES",
    multiple: true,
    question: "Qu'est-ce qui t'aiderait le plus en ce moment?",
    options: [
      { text: "Comprendre ce que je vis", services: ["Information & prévention"] },
      { text: "Trouver quelqu'un à qui parler", services: ["Écoute & soutien"] },
      { text: "Un accompagnement ou suivi plus approfondi", services: ["Suivi & accompagnement"] },
      { text: "Me renseigner sur ce qui existe", services: ["Information & prévention", "Orientation vers un professionnel"] },
      { text: "Je sais pas", services: [] },
    ],
  },
  {
    label: "CHOIX MULTIPLES",
    question: "Tu préfères quel format?",
    multiple: true,
    options: [
      { text: "En ligne", access: ["En ligne"] },
      { text: "Téléphone", access: ["Téléphone"] },
      { text: "En personne", access: ["Présentiel"] },
      { text: "À domicile", access: ["À domicile"] },
      { text: "Peu importe", access: [] },
    ],
  },
];

// ─── Calcul des filtres ───────────────────────────────────────────────────────

export function computeFilters(answers: Answers): ComputedFilters {
  const isEmergency = (answers[1] ?? []).includes("Oui, j'ai besoin d'aide maintenant");

  const themes = new Set<string>();
  (answers[2] ?? []).forEach((text) => {
    QUESTIONS[1].options.find((o) => o.text === text)?.themes?.forEach((t) => themes.add(t));
  });

  const services = new Set<string>();
  // [step, qi] : numéro d'étape (réponse) → index dans QUESTIONS (0-based)
  ([
    [3, 2],
    [4, 3],
    [5, 4],
  ] as [number, number][]).forEach(([step, qi]) => {
    (answers[step] ?? []).forEach((text) => {
      QUESTIONS[qi].options.find((o) => o.text === text)?.services?.forEach((s) => services.add(s));
    });
  });

  const access = new Set<string>();
  (answers[6] ?? []).forEach((text) => {
    if (text === "Peu importe") return;
    QUESTIONS[5].options.find((o) => o.text === text)?.access?.forEach((a) => access.add(a));
  });

  return {
    isEmergency,
    themes: Array.from(themes),
    services: Array.from(services),
    access: Array.from(access),
  };
}

// ─── Context ──────────────────────────────────────────────────────────────────

type QuestionnaireContextType = {
  answers: Answers;
  setAnswer: (step: number, selected: string[]) => void;
  reset: () => void;
  isComplete: boolean;
  filtersActive: boolean;
  activateFilters: () => void;
  dismissFilters: () => void;
};

const QuestionnaireContext = createContext<QuestionnaireContextType | null>(null);

const STORAGE_KEY = "questionnaire:state";

export function QuestionnaireProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [isComplete, setIsComplete] = useState(false);
  const [filtersActive, setFiltersActive] = useState(false);

  // Load persisted state on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const { answers: a, isComplete: c, filtersActive: f } = JSON.parse(raw);
        if (a) setAnswers(a);
        if (c) setIsComplete(c);
        if (f) setFiltersActive(f);
      } catch {}
    });
  }, []);

  // Persist whenever state changes
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, isComplete, filtersActive }));
  }, [answers, isComplete, filtersActive]);

  const setAnswer = (step: number, selected: string[]) => {
    setAnswers((prev) => ({ ...prev, [step]: selected }));
    if (step === QUESTIONS.length) {
      setIsComplete(true);
      setFiltersActive(true);
    }
  };

  const reset = () => {
    setAnswers({});
    setIsComplete(false);
    setFiltersActive(false);
  };

  const activateFilters = () => setFiltersActive(true);
  const dismissFilters = () => setFiltersActive(false);

  return (
    <QuestionnaireContext.Provider value={{ answers, setAnswer, reset, isComplete, filtersActive, activateFilters, dismissFilters }}>
      {children}
    </QuestionnaireContext.Provider>
  );
}

export function useQuestionnaire() {
  const ctx = useContext(QuestionnaireContext);
  if (!ctx) throw new Error("useQuestionnaire must be used within QuestionnaireProvider");
  return ctx;
}
