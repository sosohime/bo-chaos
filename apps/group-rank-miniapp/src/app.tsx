import type { PropsWithChildren } from "react";
import { useDidHide, useDidShow } from "@tarojs/taro";
import { hideAppUpdatePrompt, showAppUpdatePrompt } from "./lib/app-update";
import { invalidateGroupSession } from "./lib/api";
import { resetEntryNavigation } from "./lib/entry";
import { nativeMediaAppHidden, nativeMediaAppShown } from "./lib/native-media";
import { setUpdateReturnBoard } from "./lib/update-return";
import "./app.scss";

export default function App({ children }: PropsWithChildren) {
  useDidShow((options) => {
    const returningFromMedia = nativeMediaAppShown(options);
    invalidateGroupSession();
    if (!returningFromMedia) {
      setUpdateReturnBoard();
      resetEntryNavigation();
    }
    showAppUpdatePrompt(returningFromMedia);
  });
  useDidHide(() => {
    nativeMediaAppHidden();
    hideAppUpdatePrompt();
  });
  return children;
}
