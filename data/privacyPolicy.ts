// The privacy policy shown at /privacy (app/privacy.tsx). Keep it true: when the
// app starts collecting something new or sending data to another service, update
// this, the prompts in context/AiConsent.tsx and the App Store privacy labels.

/** The public address for privacy questions, shown in the policy. The
 *  contact section is left out while this is empty. */
export const PRIVACY_CONTACT_EMAIL = "mihikag03@gmail.com";

export const PRIVACY_LAST_UPDATED = "December 29, 2026";

export const PRIVACY_SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "What we collect",
    body: [
      "Account details: your email address and the username you choose. If you sign in with Apple or Google, we receive the name and email they share with us, and Google may also share your profile picture. With Apple you can hide your email.",
      "Learning activity: the songs you play, the lessons you complete, your scores and the time you spend on them, your level, badges, avatar and preferences, and when you sign in and out.",
      "Voice recordings: only when you record yourself in speaking practice and choose to check your accuracy.",
      "Written answers: the sentences you write in writing practice.",
    ],
  },
  {
    title: "How we use it",
    body: [
      "We use this information to run your account, save your progress, choose what you should practice next and give you feedback. We don't sell it or use it for advertising.",
    ],
  },
  {
    title: "AI features",
    body: [
      "Pronunciation scoring: with your permission, your recording and the line you are practicing are sent through our server to a speech model we run on Modal, a cloud hosting company. The recording is deleted once it has been processed, and we don't keep a copy.",
      "Writing feedback: with your permission, the sentence you write and the exercise it answers are sent through our server to Google's Gemini AI. We don't include your name or email, and we don't save the sentence to your account. Google handles it under its own terms.",
      "Practice questions: some questions are written by Google's Gemini AI. We send it the song title or topic and vocabulary words, not information about you.",
      "Voice and writing feedback are both optional. You can turn either one on or off at the top of this page.",
    ],
  },
  {
    title: "Who else receives data",
    body: [
      "Supabase hosts our accounts, database and server.",
      "Modal runs our pronunciation model, and Google provides writing feedback, as described above.",
      "Apple and Google handle sign-in if you choose them.",
      "YouTube (Google) plays song videos in the app. It may collect information such as your IP address, device details and viewing activity under Google's Privacy Policy.",
      "LRCLIB supplies song lyrics. It receives your IP address and which song you opened.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "We keep your account and learning activity until you delete your account. To delete it, open Profile and tap Delete account. This permanently removes your account and learning history from our database. If you signed in with Apple, we also ask Apple to disconnect the app from your Apple account.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can turn AI features off on this page, turn off microphone access in your device settings, and delete your account from Profile. Depending on where you live, you may also have the right to ask for a copy of your data or to have it corrected.",
    ],
  },
  {
    title: "Changes",
    body: ["If this policy changes, we'll update this page and the date at the top."],
  },
];
