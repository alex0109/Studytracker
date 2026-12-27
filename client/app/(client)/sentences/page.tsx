import { Title } from "@/shared/ui/Title";
import { getServerT } from "@/shared/i18n/server";
import { SentenceTrainer } from "@/features/sentence-drill";
import { SentenceTaskType } from "@/entities/sentence-drill";

type SentencesPageProps = {
  searchParams: Promise<{ type?: string; language?: string; rule?: string }>;
};

const TYPES: SentenceTaskType[] = ["Word", "Rule", "Situation"];

const Sentences = async ({ searchParams }: SentencesPageProps) => {
  const { t } = await getServerT();
  const { type, language, rule } = await searchParams;
  const initialType = TYPES.find((x) => x === type);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4">
      <div className="flex flex-col gap-1">
        <Title text={t("sentences.title")} />
        <p className="text-sm text-neutral-500">{t("sentences.subtitle")}</p>
      </div>
      <SentenceTrainer initialType={initialType} initialLanguage={language} initialRuleCode={rule} />
    </div>
  );
};

export default Sentences;
