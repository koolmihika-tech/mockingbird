// The disclaimer and credits shown at /credits (app/credits.tsx). Anything in
// [brackets] is a placeholder to replace before release. When a dataset, model
// or icon set is added or dropped, update this; ml/vocab/README.md lists where the
// vocab data comes from.

export const DISCLAIMER: string[] = [
  "All song lyrics displayed in Mockingbird are the property of their respective owners, including songwriters, artists, publishers, and record labels. Lyrics are provided for personal, educational, and informational purposes only. Mockingbird claims no ownership of any lyrics and is not affiliated with, endorsed by, or sponsored by any artist, publisher, or rights holder.",
  "English translations are provided for language-learning purposes and may not be official or authorized translations. They are offered \"as is\" with no guarantee of accuracy.",
];

export const ATTRIBUTION_INTRO =
  "Lyrics data is provided by LRCLIB (lrclib.net), a free and open-source lyrics database, used under its API terms. Mockingbird is not affiliated with or endorsed by LRCLIB. Any other datasets or sources used are credited below:";

export interface Credit {
  name: string;
  /** What it is used for, who made it and whether it was changed. */
  detail: string;
  url?: string;
  license?: { name: string; url?: string };
}

const CC_BY_SA_4 = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };
const APACHE_2 = { name: "Apache 2.0", url: "https://www.apache.org/licenses/LICENSE-2.0" };

export const CREDIT_SECTIONS: { title: string; credits: Credit[] }[] = [
  {
    title: "Datasets",
    credits: [
      {
        name: "LRCLIB",
        detail: "Lyrics and synced lyrics data.",
        url: "https://lrclib.net",
      },
      {
        name: "Language-Learning-decks",
        detail: "Most word meanings and example sentences, by GENERAL NEURO. Selected, corrected and reorganized for Mockingbird.",
        url: "https://github.com/vbvss199/Language-Learning-decks",
        license: { name: "MIT (full notice below)" },
      },
      {
        name: "wordfreq",
        detail: "Word frequency data by Robyn Speer, which Language-Learning-decks is built on.",
        url: "https://doi.org/10.5281/zenodo.7199437",
        license: CC_BY_SA_4,
      },
      {
        name: "FrequencyWords",
        detail: "Word frequency ranks by Hermit Dave, based on OpenSubtitles. Used to order and level our vocabulary.",
        url: "https://github.com/hermitdave/FrequencyWords",
        license: CC_BY_SA_4,
      },
      {
        name: "Wiktionary",
        detail: "Noun genders, from Wiktionary contributors. Combined with our other vocabulary data.",
        url: "https://www.wiktionary.org",
        license: CC_BY_SA_4,
      },
      {
        name: "spanish_data",
        detail: "The compiled Spanish versions of the FrequencyWords and Wiktionary data, by doozan.",
        url: "https://github.com/doozan/spanish_data",
        license: { name: "CC BY-SA", url: "https://github.com/doozan/spanish_data#credits" },
      },
      {
        name: "iRead4Skills Basic Lexicons per Complexity Level",
        detail: "Consulted when choosing word levels. By Rodrigo Wilkens, Alice Pintard, Thomas François, Raquel Amaro and others.",
        url: "https://doi.org/10.5281/zenodo.10889986",
        license: { name: "Creative Commons (terms on the dataset page)", url: "https://zenodo.org/records/10889986" },
      },
      {
        name: "pyspellchecker",
        detail: "Spanish word list by Tyler Barrus, based on OpenSubtitles. Used to choose the look-alike words in listening practice.",
        url: "https://github.com/barrust/pyspellchecker",
        license: { name: "MIT", url: "https://opensource.org/license/mit" },
      },
      {
        name: "Common Voice (Spanish)",
        detail: "Voice recordings by Mozilla Common Voice contributors. Used to test our pronunciation model.",
        url: "https://commonvoice.mozilla.org",
        license: { name: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
      },
    ],
  },
  {
    title: "AI models & voices",
    credits: [
      {
        name: "wav2vec2-xlsr-53-espeak-cv-ft",
        detail: "Speech model behind pronunciation scoring, by Facebook AI (Meta). From \"Simple and Effective Zero-shot Cross-lingual Phoneme Recognition\" by Qiantong Xu, Alexei Baevski and Michael Auli (2021).",
        url: "https://huggingface.co/facebook/wav2vec2-xlsr-53-espeak-cv-ft",
        license: APACHE_2,
      },
      {
        name: "Piper es_MX-claude-high",
        detail: "Synthetic Spanish voice in the listening clips, by HirCoir, distributed with Piper voices.",
        url: "https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/claude/high",
        license: APACHE_2,
      },
      {
        name: "Gemini",
        detail: "Google's AI model, which writes some practice questions and gives writing feedback. Mockingbird is not affiliated with or endorsed by Google.",
        url: "https://ai.google.dev",
      },
    ],
  },
  {
    title: "Icons",
    credits: [
      {
        name: "Avatar icons",
        detail: "Animal profile pictures generated by Claude AI.",
      },
      {
        name: "Material Design Icons",
        detail: "Icons used throughout the app, by Pictogrammers and contributors.",
        url: "https://pictogrammers.com/library/mdi/",
        license: APACHE_2,
      },
    ],
  },
];

/** The MIT license asks for this notice to travel with the deck's content. */
export const DECK_LICENSE_TITLE = "Language-Learning-decks license";
export const DECK_LICENSE: string[] = [
  "MIT License. Copyright (c) 2025 GENERAL NEURO",
  "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:",
  "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
  "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
];
