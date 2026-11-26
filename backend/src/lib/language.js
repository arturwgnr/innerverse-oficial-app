// UPDATES.md "Fix: análises da IA sempre saem em inglês, mesmo com language
// = 'pt'": entries.language was already captured but never reached the
// model, so every AI call defaulted to English. This is the one place that
// instruction text lives, shared by every prompt that needs to match its
// output to a stored 'en'/'pt' language value.
//
// EDITS.md batch 2 (confirmed bug, real Portuguese-only user): the output
// must follow the language the entry was actually WRITTEN in, independent of
// the UI language setting. entries.language used to be just the UI setting
// at save time, so detectLanguage() below reads the text itself and wins
// whenever the text is long enough to tell. The instruction is also stated
// more forcefully: the living profile and recent entries passed as context
// are often in English, and a soft one-line instruction at the end of a long
// English system prompt was being outweighed by that context.
// Token cost: about 60 extra input tokens per call, no extra calls.
const LANGUAGE_INSTRUCTIONS = {
  en: "OUTPUT LANGUAGE: English. Write every string in your JSON response (titles included) in English. Some context you were given may be in another language, that does not change the output language. Never mix languages.",
  pt: "IDIOMA DE SAÍDA: português do Brasil. Escreva TODAS as strings da sua resposta JSON (títulos incluídos) em português natural do Brasil, nunca uma tradução robótica do inglês. Estas instruções e parte do contexto (perfil, entradas anteriores) podem estar em inglês, isso NÃO muda o idioma da resposta: a pessoa escreveu em português e só lê português. Nunca misture idiomas, nunca responda em inglês.",
};

export function getLanguageInstruction(language) {
  return LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;
}

// Cheap stopword vote, no dependency and no extra LLM call. Only two
// languages are supported, so this only has to tell English from Portuguese,
// which their most frequent function words do very reliably. Accents are
// also a strong Portuguese signal (ã, õ, ç, é, ê, á, ó...).
const PT_WORDS = new Set(
  "que não nao com uma um para pra por mais mas como foi estou tô eu meu minha você voce isso esse essa está esta ele ela muito hoje dia ter tem também tambem quando porque já ja sei só ainda sobre depois nada tudo bem mim se ao aos das dos na no nas nos da de em é e o os as".split(" ")
);
const EN_WORDS = new Set(
  "the and is are was were i i'm im my you your it it's this that with for not but have has had today feel feeling felt really just about what when because so to of in on at be been do did don't dont very".split(" ")
);

export function detectLanguage(text) {
  if (typeof text !== "string") return null;
  const words = text.toLowerCase().match(/[a-zà-ÿ']+/g);
  if (!words || words.length < 2) return null;
  let pt = 0;
  let en = 0;
  for (const word of words) {
    if (PT_WORDS.has(word)) pt++;
    if (EN_WORDS.has(word)) en++;
  }
  pt += (text.match(/[ãõçâêôáéíóú]/gi) || []).length * 0.5;
  if (pt === en) return null;
  // Needs a clear margin, a mostly English sentence with one Portuguese
  // name in it shouldn't flip.
  if (pt > en * 1.3) return "pt";
  if (en > pt * 1.3) return "en";
  return null;
}

// The language an entry's AI output must use: what the text itself is
// written in when it's detectable, otherwise the stored value (fast mode
// entries are mostly a mood plus chips, where the stored UI language is the
// best signal there is), otherwise the given fallback.
export function resolveEntryLanguage(entry, fallback = "en") {
  const fromText = detectLanguage([entry?.text_content, ...(Array.isArray(entry?.bullets) ? entry.bullets : [])].filter(Boolean).join(" "));
  return fromText || entry?.language || fallback;
}

// Majority language across several entries (Chronicle, Chapters, About Me),
// ties go to the most recent entry, which is first in the list.
export function dominantLanguage(entries, fallback = "en") {
  const counts = { en: 0, pt: 0 };
  for (const entry of entries || []) {
    const lang = resolveEntryLanguage(entry, null);
    if (lang && counts[lang] !== undefined) counts[lang]++;
  }
  if (counts.pt === counts.en) return entries?.length ? resolveEntryLanguage(entries[0], fallback) : fallback;
  return counts.pt > counts.en ? "pt" : "en";
}
