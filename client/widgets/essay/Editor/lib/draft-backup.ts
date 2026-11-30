// A copy of unsaved text in this browser, for a lost connection or a closed tab. Storage may be off or full:
// then there is simply no copy
export interface DraftBackup {
  text: string;
  // The server version the text was typed on
  version: number;
  savedAt: number;
}

const key = (draftId: string) => `essay-draft:${draftId}`;

export const readBackup = (draftId: string): DraftBackup | null => {
  try {
    const raw = window.localStorage.getItem(key(draftId));
    if (!raw) return null;
    const value = JSON.parse(raw) as DraftBackup;
    return typeof value?.text === "string" && typeof value.version === "number" ? value : null;
  } catch {
    return null;
  }
};

export const writeBackup = (draftId: string, backup: DraftBackup) => {
  try {
    window.localStorage.setItem(key(draftId), JSON.stringify(backup));
  } catch {
    // Nothing to do: the server copy is still saved every second
  }
};

export const clearBackup = (draftId: string) => {
  try {
    window.localStorage.removeItem(key(draftId));
  } catch {
    // Same as above
  }
};
