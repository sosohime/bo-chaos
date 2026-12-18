import { useEffect, useRef, useState } from "react";
import Taro from "@tarojs/taro";
import { sheetViewportHeight } from "./sheet-viewport";
import { useKeyboardOwner } from "./keyboard-owner";

function windowHeight() {
  try {
    return Math.max(0, Taro.getWindowInfo?.()?.windowHeight || 0);
  } catch {
    return 0;
  }
}

/** Normal-page fixed actions need the same single-occlusion math and focus ownership as portal sheets. */
export function usePageKeyboard() {
  const [viewport, setViewport] = useState(() => ({
    window: windowHeight(),
    keyboard: 0,
  }));
  const resting = useRef(viewport.window);
  const owner = useKeyboardOwner({
    applyHeight: (nextHeight) => {
      const current = windowHeight();
      resting.current = Math.max(resting.current, current);
      setViewport({ window: current, keyboard: nextHeight });
    },
  });

  const reset = () => {
    resting.current = windowHeight();
    owner.reset();
  };

  useEffect(() => {
    owner.mount();
    const keyboardChanged = ({ height }: { height: number }) =>
      owner.reportHeight(height);
    const resized = ({
      size,
    }: {
      size: { windowHeight: number; windowWidth: number };
    }) => {
      resting.current = Math.max(resting.current, size.windowHeight);
      setViewport((previous) => ({ ...previous, window: size.windowHeight }));
    };
    Taro.onKeyboardHeightChange?.(keyboardChanged);
    Taro.onWindowResize?.(resized);
    return () => {
      owner.dispose();
      Taro.offKeyboardHeightChange?.(keyboardChanged);
      Taro.offWindowResize?.(
        resized as unknown as Parameters<typeof Taro.offWindowResize>[0],
      );
    };
  }, [owner]);

  const fieldProps = (fieldId: string, disabled = false) => ({
    onClick: () => {
      if (!disabled) owner.reportIntent(fieldId);
    },
    onFocus: (event: { detail?: { height?: number } }) => {
      const height = event?.detail?.height;
      owner.reportFocus(height && height > 0 ? height : undefined, fieldId);
    },
    onBlur: () => {
      owner.reportBlur(fieldId);
    },
    onKeyboardHeightChange: (event: { detail?: { height?: number } }) => {
      owner.reportHeight(event?.detail?.height, fieldId);
    },
  });

  const fieldContainerProps = (fieldId: string, disabled = false) => ({
    onTouchStart: () => {
      if (!disabled) owner.reportIntent(fieldId);
    },
    onTouchCancel: () => {
      owner.cancelIntent(fieldId);
    },
  });

  return {
    inset: Math.max(
      0,
      viewport.window -
        sheetViewportHeight(
          resting.current,
          viewport.window,
          viewport.keyboard,
        ),
    ),
    open: viewport.keyboard > 0,
    reset,
    confirmInput: owner.confirmInput,
    fieldProps,
    fieldContainerProps,
  };
}
