import { JoinGroupCard } from "@/features/study-group/join";

const JoinPage = async ({ params }: { params: Promise<{ token: string }> }) => {
  const { token } = await params;

  return <JoinGroupCard inviteToken={token} />;
};

export default JoinPage;
