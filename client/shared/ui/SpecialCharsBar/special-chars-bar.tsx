"use client";

import { FC, useState } from "react";
import { LuArrowBigUp } from "react-icons/lu";
import { cn } from "@/shared/lib";

// Letters a keyboard of another language may not have, by language code
const LETTERS: Record<string, string[]> = {
  de: ["ä", "ö", "ü", "ß"],
  nb: ["æ", "ø", "å"],
  da: ["æ", "ø", "å"],
  sv: ["å", "ä", "ö"],
  fr: ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "û", "ù", "œ"],
  es: ["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"],
  it: ["à", "è", "é", "ì", "ò", "ù"],
  pt: ["á", "â", "ã", "à", "ç", "é", "ê", "í", "ó", "ô", "õ", "ú"],
  pl: ["ą", "ć", "ę", "ł", "ń", "ó", "ś", "ź", "ż"],
  uk: ["ґ", "є", "і", "ї", "ʼ"],
};

export const specialLetters = (language: string | null | undefined) => (language ? LETTERS[language] ?? [] : []);

// "ß" has no single capital most keyboards know; a letter whose capital is two letters stays as it is
const upper = (letter: string) => {
  const capital = letter.toLocaleUpperCase();
  return capital.length === 1 ? capital : letter;
};

interface SpecialCharsBarProps {
  // Without a language, or one with nothing special, there is no bar
  language: string | null | undefined;
  onInsert: (letter: string) => void;
  disabled?: boolean;
  label: string;
  shiftLabel: string;
  className?: string;
}

// Buttons for the letters of the language. A press keeps the focus in the field, so typing goes on
export const SpecialCharsBar: FC<SpecialCharsBarProps> = ({ language, onInsert, disabled, label, shiftLabel, className }) => {
  const [capital, setCapital] = useState(false);
  const letters = specialLetters(language);
  if (letters.length === 0) return null;

  const hasCapitals = letters.some((letter) => upper(letter) !== letter);

  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap justify-center gap-1.5", className)}>
      {hasCapitals && (
        <button
          type="button"
          aria-label={shiftLabel}
          aria-pressed={capital}
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setCapital((prev) => !prev)}
          className={cn(
            "flex size-11 items-center justify-center rounded-lg border text-base transition sm:size-9",
            capital
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
              : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800",
          )}
        >
          <LuArrowBigUp aria-hidden />
        </button>
      )}
      {letters.map((letter) => {
        const shown = capital ? upper(letter) : letter;
        return (
          <button
            key={letter}
            type="button"
            disabled={disabled}
            // The field keeps its focus and cursor
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(shown)}
            className="flex size-11 items-center justify-center rounded-lg border border-neutral-200 bg-white text-lg
              text-neutral-900 transition hover:bg-neutral-50 disabled:opacity-50 sm:size-9 sm:text-base
              dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
          >
            {shown}
          </button>
        );
      })}
    </div>
  );
};
