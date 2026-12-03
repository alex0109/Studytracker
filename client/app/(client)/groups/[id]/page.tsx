import { GroupOverview } from "@/widgets/study-group/group-overview";

const GroupPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  return <GroupOverview groupId={id} />;
};

export default GroupPage;
