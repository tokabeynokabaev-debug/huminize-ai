export type Lang = "uz" | "ru" | "en";

const MAPS: Record<Lang, Record<string, string>> = {
  uz: {
    binobarin: "shuning uchun",
    "shu sababli": "shuning uchun",
    "ilova qilib aytganda": "qo'shimcha qilib",
    "xulosa qilib aytganda": "oxirida",
    "muhim ahamiyatga ega": "muhim",
    "ushbu": "bu",
    "mazkur": "shu",
    "shuningdek": "yana",
    "ammo lekin": "lekin",
    "natijada": "shunday qilib",
  },
  ru: {
    "следовательно": "так что",
    "таким образом": "значит",
    "более того": "к тому же",
    "кроме того": "ещё",
    "в заключение": "в итоге",
    "необходимо отметить": "стоит сказать",
    "важно понимать": "надо понимать",
    "является": "—",
    "осуществлять": "делать",
    "данный": "этот",
  },
  en: {
    furthermore: "also",
    moreover: "plus",
    additionally: "also",
    however: "but",
    therefore: "so",
    consequently: "so",
    "in conclusion": "finally",
    "it is important to note": "note that",
    "utilize": "use",
    "demonstrate": "show",
    "facilitate": "help",
    "leverage": "use",
    "in order to": "to",
  },
};

export function applySynonyms(text: string, lang: Lang): { text: string; replacements: number } {
  const map = MAPS[lang];
  let count = 0;
  let result = text;
  for (const [from, to] of Object.entries(map)) {
    const re = new RegExp(`\\b${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
    result = result.replace(re, (match) => {
      count++;
      // preserve capitalization
      if (match[0] === match[0].toUpperCase()) {
        return to.charAt(0).toUpperCase() + to.slice(1);
      }
      return to;
    });
  }
  return { text: result, replacements: count };
}

export const PROMPTS: Record<Lang, string> = {
  uz: "Ushbu matnni o'zbek tilining tabiiy so'zlashuv va adabiy qoidalariga moslab, inson yozgandek qayta yoz. AI detektorlariga tushmasin. Faqat qayta yozilgan matnni qaytar, hech qanday izoh qo'shma.",
  ru: "Перепиши этот текст так, чтобы он звучал максимально естественно и по-человечески. Избегай типичных конструкций ИИ. Верни только переписанный текст без пояснений.",
  en: "Rewrite this text to sound 100% human, with natural flow and varied vocabulary. Bypass all AI detectors. Return only the rewritten text without any commentary.",
};

export const LANG_LABELS: Record<Lang, string> = {
  uz: "O'zbek",
  ru: "Русский",
  en: "English",
};
