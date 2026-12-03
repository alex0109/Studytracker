import { ITagResponse } from "@/entities/tag/@x/material";
import { MaterialStatusEnum } from "./material-status.type";
import { MaterialTypeEnum } from "./material-type.type";

import { INoteResponse } from "@/entities/note/@x/material";
import { RichTextDocument } from "@/shared/types";

export interface IMaterialResponse {
  id: string;
  assessmentId: string;
  title: string;
  type: MaterialTypeEnum;
  materialTags?: ITagResponse[];
  notes?: INoteResponse[];
  link?: string;
  content?: RichTextDocument;
  status: MaterialStatusEnum;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  // Copy received through a share link or from the library
  isImported?: boolean;
  // Copy of a library material
  isFromLibrary?: boolean;
  importedAt?: Date;
  // A library copy that follows the library: its library parts are read-only and updates come in
  isLocked?: boolean;
  // The library material it was added from, kept after the copy was made the user's own
  libraryItemId?: string | null;
  // The library material was removed: the locked copy keeps what it has, no more updates
  sourceRemoved?: boolean;
  // A locked copy of a study group owner's material; sourceRemoved then means the group ended or was left
  isFromGroup?: boolean;
}
