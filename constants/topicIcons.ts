import type { MaterialCommunityIcons } from "@expo/vector-icons";
import type { TopicKey } from "../data/curriculum";

/** Icon per vocab topic, for lesson circles and flashcard decks. */
export const TOPIC_ICONS: Record<TopicKey, keyof typeof MaterialCommunityIcons.glyphMap> = {
  greetings: "hand-wave",
  core: "star-outline",
  numbers: "numeric",
  time: "calendar-month-outline",
  people: "account-group-outline",
  family: "heart-outline",
  body: "human",
  food: "food-apple-outline",
  home: "home-outline",
  clothing: "tshirt-crew-outline",
  city: "city-variant-outline",
  travel: "airplane",
  work: "briefcase-outline",
  school: "school-outline",
  shopping: "cart-outline",
  nature: "weather-partly-cloudy",
  animals: "paw",
  leisure: "soccer",
  media: "music",
  communication: "message-text-outline",
  feelings: "emoticon-happy-outline",
  description: "palette-outline",
  actions: "run",
  ideas: "lightbulb-outline",
  society: "bank-outline",
};
