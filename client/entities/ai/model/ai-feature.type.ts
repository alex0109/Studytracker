// Same values as backend AiFeature
export enum AiFeatureEnum {
  QuestionGeneration = "QuestionGeneration",
  DictionaryGeneration = "DictionaryGeneration",
  AnswerGrading = "AnswerGrading",
  SummaryGeneration = "SummaryGeneration",
  MistakeExplanation = "MistakeExplanation",
  WordLookup = "WordLookup",
  EssayReview = "EssayReview",
  WordExplanation = "WordExplanation",
  PodcastGeneration = "PodcastGeneration",
  VideoTranscript = "VideoTranscript",
  EssayTopicGeneration = "EssayTopicGeneration",
  EssayReadAloud = "EssayReadAloud",
  // A sentence or a definition checked; uses the word explanations' quota
  WordCheck = "WordCheck",
  // A whole material written from the user's request; uses the summaries' quota
  MaterialGeneration = "MaterialGeneration",
  // A reply of Stuart, the study companion
  StuartChat = "StuartChat",
}
