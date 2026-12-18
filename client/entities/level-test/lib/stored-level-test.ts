import { IStoredLevelTest } from "../model";

const KEY = "studytracker.levelTest";
const CHANGED = "studytracker:level-test";

// Where it lives when the browser refuses storage (some private modes): the test goes on until a reload
let memory: string | null = null;

// One attempt per browser: a guest's token lives only here, so it survives a reload and the sign-in after the test.
// Read through useSyncExternalStore: the raw string is the snapshot, so it stays the same between renders
export const storedLevelTestSnapshot = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return memory;
  }
};

export const subscribeStoredLevelTest = (onChange: () => void) => {
  // "storage" covers other tabs, the custom event this one
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
};

export const parseStoredLevelTest = (raw: string | null): IStoredLevelTest | null => {
  try {
    const value = JSON.parse(raw ?? "null");
    return value && typeof value.attemptId === "string" && typeof value.language === "string" ? value : null;
  } catch {
    return null;
  }
};

const save = (value: string | null) => {
  memory = value;
  try {
    if (value === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {
    // Kept in memory instead
  }
  window.dispatchEvent(new Event(CHANGED));
};

export const writeStoredLevelTest = (value: IStoredLevelTest) => save(JSON.stringify(value));

export const clearStoredLevelTest = () => save(null);
