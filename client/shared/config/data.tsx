import {
  LuBookOpen,
  LuCalendarCheck,
  LuChartColumn,
  LuCompass,
  LuFeather,
  LuGauge,
  LuHouse,
  LuLibrary,
  LuLogIn,
  LuPenLine,
  LuSettings,
} from "react-icons/lu";

// Names are translation keys under "nav"
export const links = [
  { name: "home", hash: "/home", icon: LuHouse },
  { name: "guide", hash: "/guide", icon: LuCompass },
  { name: "library", hash: "/library", icon: LuLibrary },
  { name: "auth", hash: "/sign-in", icon: LuLogIn },
] as const;

export const authorizedLinks = [
  { name: "today", hash: "/app", icon: LuCalendarCheck },
  { name: "materials", hash: "/materials", icon: LuBookOpen },
  { name: "essays", hash: "/essays", icon: LuFeather },
  { name: "training", hash: "/sentences", icon: LuPenLine },
  { name: "library", hash: "/library", icon: LuLibrary },
] as const;

// The user menu behind the round icon in the top right corner: everything about the account and help
export const userMenuLinks = [
  { name: "settings", hash: "/account", icon: LuSettings },
  { name: "statistics", hash: "/statistics", icon: LuChartColumn },
  // What the user pays for and what it includes
  { name: "plan", hash: "/limits", icon: LuGauge },
  { name: "guide", hash: "/guide", icon: LuCompass },
] as const;

