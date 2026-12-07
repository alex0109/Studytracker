"use client";

import { FC, useEffect, useState } from "react";
import { IMaterialsView, MaterialsSideBar, MaterialsSidebarSectionEnum } from "@/widgets/MaterialsSideBar";
import { MaterialContent } from "@/widgets/MaterialContent";
import { NotesContent } from "@/widgets/NotesContent";
import { DictionaryContent } from "@/widgets/DictionaryContent";
import { QuestionsContent } from "@/widgets/QuestionsContent";
import { AttemptsContent } from "@/widgets/AttemptsContent";
import { MaterialTags } from "@/widgets/MaterialTags";
import { DeadlinePlanCard, DeadlineProperty } from "@/widgets/Deadlines";
import { TodayReminder } from "@/widgets/TodayReview";
import { MaterialHistory } from "@/widgets/MaterialHistory";
import { MaterialGroups } from "@/widgets/study-group/material-groups";
import { useFeatures } from "@/entities/material-history";
import { StreakLine } from "@/entities/statistics";
import { MilestoneSharePrompt } from "@/features/share-card/create-share-card";
import { AddChapterButton } from "@/features/note/add-chapter";
import { MaterialFirstScreenEnum } from "@/entities/material";
import { NoteTypeEnum } from "@/entities/note";

// The page puts the widgets together: the list, and next to it the open material, note or
// dictionary with the blocks they show inside
const OpenContent: FC<{ view: IMaterialsView }> = ({ view }) => {
  const { section, material, note, dictionaryId, openMaterial, openNote, openDictionary, startScreen, clearStart } = view;
  const features = useFeatures();
  // Right after the material was made: taken here, so it waits for whatever opens later
  const [start, setStart] = useState(startScreen);
  useEffect(() => {
    if (startScreen) clearStart();
  }, [startScreen, clearStart]);
  const started = () => setStart(undefined);
  const chapters = (material.notes ?? []).filter((item) => item.type === NoteTypeEnum.text).length;

  if (section === MaterialsSidebarSectionEnum.Notes) {
    return note ? (
      <NotesContent
        materialId={material.id}
        noteId={note.id}
        title={note.title}
        type={note.type}
        onOpenDictionary={openDictionary}
        onDeleted={() => openMaterial(material.id)}
        questions={<QuestionsContent materialId={material.id} noteId={note.id} assessmentId={material.assessmentId} />}
        actions={
          material.type === "book" && !material.isLocked ? (
            <AddChapterButton materialId={material.id} next={chapters + 1} onAdded={openNote} />
          ) : undefined
        }
      />
    ) : null;
  }

  if (section === MaterialsSidebarSectionEnum.Dictionary) {
    return dictionaryId ? (
      <DictionaryContent
        key={dictionaryId}
        materialId={material.id}
        dictionaryId={dictionaryId}
        onDeleted={() => openMaterial(material.id)}
        startAdding={start === MaterialFirstScreenEnum.Dictionary}
      />
    ) : null;
  }

  return (
    <>
      {/* Siblings: each needs its own key, both start afresh for another material */}
      {features.shareCards && <MilestoneSharePrompt key={`share:${material.id}`} materialId={material.id} />}
      <MaterialContent
        key={`content:${material.id}`}
        id={material.id}
        title={material.title}
        type={material.type}
        link={material.link}
        status={material.status}
        createdAt={material.createdAt}
        isImported={material.isImported}
        isFromLibrary={material.isFromLibrary}
        importedAt={material.importedAt}
        isLocked={material.isLocked}
        sourceRemoved={material.sourceRemoved}
        isFromGroup={material.isFromGroup}
        onOpenDictionary={openDictionary}
        startScreen={start}
        slots={{
          questions: (
            <QuestionsContent
              materialId={material.id}
              assessmentId={material.assessmentId}
              startCreating={start === MaterialFirstScreenEnum.CreateQuestion}
              onStarted={started}
            />
          ),
          attempts: <AttemptsContent materialId={material.id} />,
          deadlinePlan: <DeadlinePlanCard materialId={material.id} compact />,
          subjects: <MaterialTags materialId={material.id} materialTags={material.materialTags} compact />,
          deadline: <DeadlineProperty materialId={material.id} />,
          history: features.materialHistory ? <MaterialHistory materialId={material.id} /> : undefined,
          groups: <MaterialGroups materialId={material.id} title={material.title} isFromGroup={material.isFromGroup} />,
        }}
      />
    </>
  );
};

// What "Today" waits for sits above the list, as wide as it; the narrower streak is centred over it
export const MaterialsWorkspace: FC = () => (
  <>
    <div className="mt-3 flex w-full justify-center lg:w-[94%] xl:w-[90%]">
      <StreakLine />
    </div>
    <TodayReminder className="mt-3 lg:w-[94%] xl:w-[90%]" />
    <MaterialsSideBar renderContent={(view) => <OpenContent view={view} />} />
  </>
);
