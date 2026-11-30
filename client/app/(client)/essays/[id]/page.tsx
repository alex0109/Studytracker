import { EssayEditor } from "@/widgets/essay/Editor";

type Props = { params: Promise<{ id: string }> };

const Essay = async ({ params }: Props) => {
  const { id } = await params;

  return <EssayEditor essayId={id} />;
};

export default Essay;
