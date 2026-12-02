import Taro from "@tarojs/taro";
import { nativeMediaInProgress } from "./native-media";
import { currentEntry } from "./entry";
import { discardUpdateReturn, saveUpdateReturn } from "./update-return";

let updateManager: Taro.UpdateManager | undefined;
let updateReady = false;
let canPrompt = false;
let promptOpen = false;

async function offerRestart() {
  if (!updateManager || !updateReady || !canPrompt || promptOpen || nativeMediaInProgress()) return;
  canPrompt = false;
  promptOpen = true;
  try {
    await Taro.showModal({
      title: "小本儿有新版本",
      content: "新版已下载，请重启小程序继续使用。",
      confirmText: "立即重启",
      showCancel: false,
    });
  } catch {
    // A dismissed or unavailable dialog must not leave the old version running.
  }
  try { saveUpdateReturn(currentEntry()); } catch { /* Restart even if the entry context is unavailable. */ }
  try {
    updateManager.applyUpdate();
    updateReady = false;
  } catch {
    discardUpdateReturn();
    // Retry a failed platform restart on the next foreground entry.
  } finally {
    promptOpen = false;
    canPrompt = false;
  }
}

export function showAppUpdatePrompt(returningFromMedia: boolean) {
  canPrompt = !returningFromMedia;
  if (!updateManager) {
    updateManager = Taro.getUpdateManager?.();
    updateManager?.onUpdateReady(() => {
      updateReady = true;
      void offerRestart();
    });
  }
  void offerRestart();
}

export function hideAppUpdatePrompt() {
  canPrompt = false;
}
