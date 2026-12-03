// Same values as backend FlashcardExercise, SessionExercise and ExerciseVerdict
// How one card is practised
export enum FlashcardExerciseEnum {
  Card = "Card",
  Typing = "Typing",
  // Checked by AI
  Sentence = "Sentence",
  Definition = "Definition",
}

// The choice for a whole session; "Mixed" types the words already known and shows the rest as cards
export enum SessionExerciseEnum {
  Cards = "Cards",
  Typing = "Typing",
  Mixed = "Mixed",
  // A sentence and a definition in turns for every word
  Ai = "Ai",
}

// The language a definition is written in
export enum AnswerLanguageEnum {
  Target = "Target",
  Native = "Native",
}

export enum ExerciseVerdictEnum {
  Correct = "Correct",
  Almost = "Almost",
  Wrong = "Wrong",
}
