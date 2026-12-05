export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  actionLabel?: string;
  actionHref?: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-free",
    question: "is pyqs.site really free?",
    answer:
      "yes, $0 forever with no logins. paste your own gemini or claude api key and study offline.",
  },
  {
    id: "faq-key",
    question: "where do my api keys go?",
    answer:
      "only in your browser's local storage. calls go straight to google gemini or anthropic claude with no backend.",
    actionLabel: "open key settings",
    actionHref: "/workspace?action=settings",
  },
  {
    id: "faq-formats",
    question: "which paper formats can i upload?",
    answer:
      "upload pdfs, screenshots, or raw text for any college exam or subject.",
    actionLabel: "open builder",
    actionHref: "/workspace?action=build",
  },
  {
    id: "faq-repeats",
    question: "how are repeated questions detected?",
    answer:
      "questions group by topic across distinct exam years (2x, 3x, 4x+).",
  },
  {
    id: "faq-data",
    question: "where does my study data go?",
    answer:
      "saved in your browser and optionally synced as real .json files in a pc folder.",
  },
  {
    id: "faq-diff",
    question: "how is this different from chatgpt?",
    answer:
      "instead of buried chat threads, you get repeat sorting, cropped diagrams, clean math, and offline sync.",
  },
  {
    id: "faq-append",
    question: "can i add next year's paper later?",
    answer:
      "yes, click + add paper to merge new exams without losing notes or progress.",
  },
  {
    id: "faq-oss",
    question: "can i run or fork it myself?",
    answer:
      "yes, pyqs.site is open-source next.js with zero database or server secrets.",
  },
];
