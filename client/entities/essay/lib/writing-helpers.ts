import { EssayTaskType } from "../model";

// Linking words and useful phrases for writing, per essay language and kind of text. Written in the language being
// learned (they are what goes into the text), shipped with the app: no AI call while typing
export interface IHelperGroup {
  title: string;
  phrases: string[];
}

type Kind = "Essay" | "FormalLetter" | "InformalLetter" | "Description";

const HELPERS: Record<string, Record<Kind, IHelperGroup[]>> = {
  "en-GB": {
    Essay: [
      { title: "Introduction", phrases: ["Nowadays, more and more people…", "It is often argued that…", "In this essay, I will discuss…"] },
      { title: "Opinion", phrases: ["In my opinion,", "I strongly believe that…", "From my point of view,"] },
      { title: "Adding", phrases: ["Furthermore,", "In addition,", "What is more,"] },
      { title: "Contrast", phrases: ["However,", "On the other hand,", "Although…", "Nevertheless,"] },
      { title: "Examples", phrases: ["For example,", "For instance,", "such as"] },
      { title: "Conclusion", phrases: ["In conclusion,", "To sum up,", "Overall,"] },
    ],
    FormalLetter: [
      { title: "Opening", phrases: ["Dear Sir or Madam,", "Dear Mr …,", "I am writing to…", "I am writing with regard to…"] },
      { title: "Requests", phrases: ["I would be grateful if you could…", "Could you please…", "I would like to know whether…"] },
      { title: "Problems", phrases: ["Unfortunately,", "I am disappointed with…", "I would like to complain about…"] },
      { title: "Closing", phrases: ["I look forward to hearing from you.", "Yours faithfully,", "Yours sincerely,"] },
    ],
    InformalLetter: [
      { title: "Opening", phrases: ["Dear …,", "Hi …,", "Thanks for your letter.", "It was great to hear from you."] },
      { title: "Linking", phrases: ["Anyway,", "By the way,", "Guess what?"] },
      { title: "Suggestions", phrases: ["Why don't we…?", "How about…?", "Let me know if…"] },
      { title: "Closing", phrases: ["Hope to hear from you soon.", "Take care,", "Best wishes,"] },
    ],
    Description: [
      { title: "Describing", phrases: ["It is located…", "What I like most about … is…", "It reminds me of…"] },
      { title: "Order", phrases: ["First,", "After that,", "Finally,", "While…"] },
      { title: "Feelings", phrases: ["I felt…", "It made me…"] },
    ],
  },
  de: {
    Essay: [
      { title: "Einleitung", phrases: ["Heutzutage …", "Immer mehr Menschen …", "In diesem Text möchte ich …"] },
      { title: "Meinung", phrases: ["Meiner Meinung nach …", "Ich bin der Ansicht, dass …", "Ich finde, dass …"] },
      { title: "Ergänzen", phrases: ["Außerdem …", "Darüber hinaus …", "Hinzu kommt, dass …"] },
      { title: "Gegensatz", phrases: ["Allerdings …", "Einerseits … andererseits …", "Obwohl …", "Trotzdem …"] },
      { title: "Beispiele", phrases: ["Zum Beispiel …", "Ein Beispiel dafür ist …"] },
      { title: "Schluss", phrases: ["Zusammenfassend lässt sich sagen, dass …", "Abschließend …", "Alles in allem …"] },
    ],
    FormalLetter: [
      { title: "Anfang", phrases: ["Sehr geehrte Damen und Herren,", "Sehr geehrte Frau …,", "Sehr geehrter Herr …,", "ich schreibe Ihnen, weil …"] },
      { title: "Bitte", phrases: ["Ich wäre Ihnen dankbar, wenn …", "Könnten Sie mir bitte mitteilen, ob …", "Ich möchte Sie bitten, …"] },
      { title: "Beschwerde", phrases: ["Leider muss ich mich über … beschweren.", "Ich bin mit … nicht zufrieden."] },
      { title: "Schluss", phrases: ["Ich freue mich auf Ihre Antwort.", "Vielen Dank im Voraus.", "Mit freundlichen Grüßen"] },
    ],
    InformalLetter: [
      { title: "Anfang", phrases: ["Liebe …,", "Lieber …,", "Hallo …,", "Vielen Dank für deine Nachricht!", "Wie geht es dir?"] },
      { title: "Verbinden", phrases: ["Übrigens …", "Weißt du was?", "Stell dir vor, …"] },
      { title: "Vorschläge", phrases: ["Wie wäre es, wenn …?", "Hast du Lust, …?", "Sag mir Bescheid, ob …"] },
      { title: "Schluss", phrases: ["Ich freue mich auf deine Antwort.", "Bis bald!", "Viele Grüße", "Liebe Grüße"] },
    ],
    Description: [
      { title: "Beschreiben", phrases: ["Es liegt …", "Am besten gefällt mir …", "Es erinnert mich an …"] },
      { title: "Reihenfolge", phrases: ["Zuerst …", "Danach …", "Zum Schluss …", "Während …"] },
      { title: "Gefühle", phrases: ["Ich habe mich … gefühlt.", "Das hat mich … gemacht."] },
    ],
  },
  nb: {
    Essay: [
      { title: "Innledning", phrases: ["I dag …", "Stadig flere mennesker …", "I denne teksten skal jeg drøfte …"] },
      { title: "Mening", phrases: ["Etter min mening …", "Jeg mener at …", "Jeg synes at …"] },
      { title: "Tillegg", phrases: ["Dessuten …", "I tillegg …", "Det er også viktig at …"] },
      { title: "Motsetning", phrases: ["Men …", "På den ene siden … på den andre siden …", "Selv om …", "Likevel …"] },
      { title: "Eksempler", phrases: ["For eksempel …", "Et eksempel på dette er …"] },
      { title: "Avslutning", phrases: ["Til slutt vil jeg si at …", "Kort sagt …", "Alt i alt …"] },
    ],
    FormalLetter: [
      { title: "Start", phrases: ["Hei,", "Jeg skriver fordi …", "Jeg tar kontakt angående …"] },
      { title: "Forespørsel", phrases: ["Jeg hadde satt pris på om …", "Kan dere gi meg beskjed om …", "Jeg vil gjerne vite om …"] },
      { title: "Klage", phrases: ["Dessverre er jeg ikke fornøyd med …", "Jeg vil klage på …"] },
      { title: "Avslutning", phrases: ["Jeg ser fram til å høre fra dere.", "Takk på forhånd.", "Med vennlig hilsen"] },
    ],
    InformalLetter: [
      { title: "Start", phrases: ["Hei …!", "Kjære …,", "Takk for meldingen!", "Hvordan har du det?"] },
      { title: "Binde sammen", phrases: ["Forresten …", "Vet du hva?", "Tenk deg …"] },
      { title: "Forslag", phrases: ["Skal vi …?", "Hva med å …?", "Si fra om …"] },
      { title: "Avslutning", phrases: ["Gleder meg til å høre fra deg.", "Snakkes!", "Hilsen", "Klem"] },
    ],
    Description: [
      { title: "Beskrive", phrases: ["Det ligger …", "Det jeg liker best med … er …", "Det minner meg om …"] },
      { title: "Rekkefølge", phrases: ["Først …", "Etterpå …", "Til slutt …", "Mens …"] },
      { title: "Følelser", phrases: ["Jeg følte meg …", "Det gjorde meg …"] },
    ],
  },
};

// Nothing for languages without content, and "Other" gets the essay's linking words
export const writingHelpers = (language: string | null | undefined, taskType: EssayTaskType): IHelperGroup[] => {
  const byKind = language ? HELPERS[language] : undefined;
  if (!byKind) return [];
  return byKind[taskType === "Other" ? "Essay" : taskType];
};

// Whether a challenge word is in the text, also when it is inflected (a rough guess for the writer; the review
// decides): the word itself, or its first letters when it is long enough to have endings
export const usesWord = (text: string, term: string): boolean => {
  const haystack = text.toLocaleLowerCase();
  const needle = term.trim().toLocaleLowerCase();
  if (!needle) return false;
  if (haystack.includes(needle)) return true;
  return needle.length >= 6 && !needle.includes(" ") && haystack.includes(needle.slice(0, needle.length - 2));
};
