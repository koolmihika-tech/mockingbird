import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, Dialog, Portal, Text } from "react-native-paper";
import { useSupabaseAuth } from "./SupabaseAuth";

/** What the learner's data is sent out for: scoring a voice recording, or
 *  checking a written sentence. Each is agreed to separately. */
export type AiFeature = "voice" | "writing";
type Choice = "granted" | "denied";
type Choices = Partial<Record<AiFeature, Choice>>;

/** "cancelled" means no choice was made (they left to read the policy). */
export type ConsentResult = Choice | "cancelled";

const PROMPTS: Record<AiFeature, { title: string; body: string }> = {
  voice: {
    title: "Send your recording for AI scoring?",
    body:
      "To score your pronunciation, Mockingbird sends your voice recording and the line you're practicing to an AI speech model we run on Modal, a cloud hosting company. The recording is deleted once it has been processed.",
  },
  writing: {
    title: "Send your writing to Google's AI?",
    body:
      "To check your sentences, Mockingbird sends what you write, along with the exercise, to Google's Gemini AI. Your name and email are not included, so avoid writing personal details.",
  },
};

interface AiConsentContextType {
  choices: Choices;
  setChoice: (feature: AiFeature, choice: Choice) => Promise<void>;
  /** Resolves the saved choice, asking first if there isn't one. `askAgain`
   *  also re-asks someone who said no, for when they tap the feature itself. */
  requestConsent: (feature: AiFeature, askAgain?: boolean) => Promise<ConsentResult>;
}

const AiConsentContext = createContext<AiConsentContextType | undefined>(undefined);

async function readChoices(key: string): Promise<Choices> {
  try {
    return JSON.parse((await AsyncStorage.getItem(key)) ?? "{}");
  } catch {
    return {}; // Unreadable means not agreed, so we ask again.
  }
}

export function AiConsentProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user } = useSupabaseAuth();
  // Per account, so one person's yes never covers someone else on the device.
  const storageKey = `aiConsent:${user?.id ?? "guest"}`;

  const [choices, setChoices] = useState<Choices>({});
  const [asking, setAsking] = useState<AiFeature | null>(null);
  const resolver = useRef<((result: ConsentResult) => void) | null>(null);

  useEffect(() => {
    let cancelled = false;
    setChoices({});
    void readChoices(storageKey).then((saved) => {
      if (!cancelled) setChoices(saved);
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  const setChoice = useCallback(
    async (feature: AiFeature, choice: Choice) => {
      setChoices((prev) => ({ ...prev, [feature]: choice }));
      try {
        const saved = await readChoices(storageKey);
        await AsyncStorage.setItem(storageKey, JSON.stringify({ ...saved, [feature]: choice }));
      } catch (e) {
        console.error("Failed to save AI choice:", e);
      }
    },
    [storageKey]
  );

  const requestConsent = useCallback(
    async (feature: AiFeature, askAgain = false): Promise<ConsentResult> => {
      const saved = (await readChoices(storageKey))[feature];
      if (saved === "granted" || (saved === "denied" && !askAgain)) return saved;
      return new Promise<ConsentResult>((resolve) => {
        resolver.current?.("cancelled");
        resolver.current = resolve;
        setAsking(feature);
      });
    },
    [storageKey]
  );

  const finish = useCallback((result: ConsentResult) => {
    setAsking(null);
    resolver.current?.(result);
    resolver.current = null;
  }, []);

  async function choose(choice: Choice) {
    if (asking) await setChoice(asking, choice);
    finish(choice);
  }

  const value = useMemo(() => ({ choices, setChoice, requestConsent }), [choices, setChoice, requestConsent]);

  return (
    <AiConsentContext.Provider value={value}>
      {children}
      <Portal>
        <Dialog visible={asking !== null} onDismiss={() => finish("cancelled")}>
          <Dialog.Title>{asking ? PROMPTS[asking].title : ""}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{asking ? PROMPTS[asking].body : ""}</Text>
            <Text variant="bodyMedium" style={{ marginTop: 12 }}>
              This is optional. You can change your mind at any time on the Privacy page.
            </Text>
            <Button
              mode="text"
              compact
              style={{ alignSelf: "flex-start", marginTop: 8 }}
              onPress={() => {
                finish("cancelled");
                router.push("/privacy" as any);
              }}
            >
              Read the privacy policy
            </Button>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => void choose("denied")}>Don&apos;t allow</Button>
            <Button onPress={() => void choose("granted")}>Allow</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </AiConsentContext.Provider>
  );
}

export function useAiConsent() {
  const ctx = useContext(AiConsentContext);
  if (!ctx) throw new Error("useAiConsent must be used within AiConsentProvider");
  return ctx;
}
