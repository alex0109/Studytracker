import { switchInterfaceType } from "@/shared/ui/SwitchInterface";
import { LuBookCheck, LuNotebookPen, LuBookMarked, LuHistory } from "react-icons/lu";
import { MaterialInterfaceEnum } from "./material-interface-enum";

export const materialInterface: switchInterfaceType[] = [
  { key: 943, name: MaterialInterfaceEnum.Material, icon: <LuNotebookPen /> },
  { key: 142, name: MaterialInterfaceEnum.Questions, icon: <LuBookCheck /> },
  { key: 623, name: MaterialInterfaceEnum.Attempts, icon: <LuBookMarked /> },
];

// Added after the others when material history is on
export const materialHistoryTab: switchInterfaceType = {
  key: 871,
  name: MaterialInterfaceEnum.History,
  icon: <LuHistory />,
};
