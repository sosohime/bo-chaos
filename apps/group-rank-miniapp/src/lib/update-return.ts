import Taro from "@tarojs/taro";
import type { EntryIntent } from "./entry";

const storageKey = "group-rank-update-return-v1";
const lifetime = 60_000;
let readingBoardId = "";

export function setUpdateReturnBoard(id = "") {
  readingBoardId = id;
}

function entryKey(entry: EntryIntent) {
  return JSON.stringify([entry.kind, entry.boardId, entry.draftId, entry.templateId, entry.personalResult === true]);
}

export function saveUpdateReturn(entry: EntryIntent) {
  if (entry.kind === "lobby") return;
  try {
    Taro.setStorageSync(storageKey, {
      entryKey: entryKey(entry),
      boardId: readingBoardId,
      expiresAt: Date.now() + lifetime,
    });
  } catch { /* Storage availability must not block an update. */ }
}

export function discardUpdateReturn() {
  try { Taro.removeStorageSync(storageKey); } catch { /* Best effort on restart failure. */ }
}

export function takeUpdateReturn(entry: EntryIntent) {
  try {
    const saved = Taro.getStorageSync(storageKey);
    if (!saved) return;
    Taro.removeStorageSync(storageKey);
    if (typeof saved.expiresAt !== "number" || saved.expiresAt <= Date.now() || saved.expiresAt > Date.now() + lifetime) return;
    // A verified directory still decides whether the saved board can be opened.
    return { boardId: saved.entryKey === entryKey(entry) && typeof saved.boardId === "string" ? saved.boardId : "" };
  } catch { return; }
}
