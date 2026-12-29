// Unsaved writing is kept in this browser, so a closed tab or lost signal does
// not lose it.
const PREFIX = 'gg-draft:';

export function readDraft(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key));
  } catch {
    return null;
  }
}

export function writeDraft(key, draft) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(draft));
  } catch {
    // storage full or blocked: saving the entry still works
  }
}

export const removeDraft = (key) => localStorage.removeItem(PREFIX + key);

export function removeAllDrafts() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .forEach((key) => localStorage.removeItem(key));
}
