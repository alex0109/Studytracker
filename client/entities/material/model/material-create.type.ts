import { MaterialStatusEnum } from "./material-status.type";
import { MaterialTypeEnum } from "./material-type.type";

export interface IMaterialCreate {
  title: string;
  type: MaterialTypeEnum;
  status: MaterialStatusEnum;
  // Made once per "create": a retried request gets the same material
  requestId?: string;
  // The interface language the template's texts are written in
  locale?: string;
}
