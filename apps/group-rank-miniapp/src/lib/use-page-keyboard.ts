import { useEffect, useRef, useState } from "react";
import Taro from "@tarojs/taro";
import { sheetViewportHeight } from "./sheet-viewport";

const PENDING_HEIGHT_TTL_MS = 500;
const BLUR_FALLBACK_MS = 120;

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
  const keyboardRef = useRef(0);
  const focusedField = useRef("");
  const awaitingHeight = useRef(false);
  const blurGraceField = useRef("");
  const pendingHeights = useRef(
    new Map<string, { height: number; at: number }>(),
  );
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  const clearBlurTimer = () => {
    if (!blurTimer.current) return;
    clearTimeout(blurTimer.current);
    blurTimer.current = null;
  };

  const applyKeyboard = (nextHeight: number) => {
    const current = windowHeight();
    resting.current = Math.max(resting.current, current);
    keyboardRef.current = nextHeight;
    setViewport({ window: current, keyboard: nextHeight });
  };

  const reset = () => {
    clearBlurTimer();
    blurGraceField.current = "";
    focusedField.current = "";
    pendingHeights.current.clear();
    keyboardRef.current = 0;
    resting.current = windowHeight();
    setViewport({ window: resting.current, keyboard: 0 });
  };

  const reportFocus = (height?: number, fieldId?: string) => {
    clearBlurTimer();
    blurGraceField.current = "";
    if (fieldId) focusedField.current = fieldId;
    const positiveFocusHeight =
      height !== undefined && Number.isFinite(height) && height > 0
        ? Math.round(height)
        : 0;
    let nextHeight = positiveFocusHeight;
    if (!nextHeight) {
      const now = Date.now();
      const fieldPending = fieldId
        ? pendingHeights.current.get(fieldId)
        : undefined;
      const globalPending = pendingHeights.current.get("");
      const chosen =
        fieldPending && now - fieldPending.at <= PENDING_HEIGHT_TTL_MS
          ? fieldPending
          : globalPending && now - globalPending.at <= PENDING_HEIGHT_TTL_MS
            ? globalPending
            : undefined;
      nextHeight = chosen?.height ?? 0;
    }
    // Borrow the previous height for layout only, until this field reports one.
    awaitingHeight.current = !nextHeight;
    pendingHeights.current.clear();
    applyKeyboard(nextHeight || keyboardRef.current);
  };

  const reportHeight = (height?: number, fieldId?: string) => {
    if (height === undefined) return;
    const nextHeight = Number.isFinite(height)
      ? Math.max(0, Math.round(height))
      : 0;
    if (!nextHeight) {
      if (fieldId && focusedField.current && focusedField.current !== fieldId)
        return;
      clearBlurTimer();
      blurGraceField.current = "";
      // A global close can still belong to the previous keyboard.
      if (fieldId || !awaitingHeight.current) focusedField.current = "";
      pendingHeights.current.clear();
      applyKeyboard(0);
      return;
    }
    if (!focusedField.current) {
      if (
        !blurGraceField.current ||
        (fieldId && fieldId !== blurGraceField.current)
      ) {
        pendingHeights.current.set(fieldId || "", {
          height: nextHeight,
          at: Date.now(),
        });
      }
      return;
    }
    if (fieldId && fieldId !== focusedField.current) {
      pendingHeights.current.set(fieldId, {
        height: nextHeight,
        at: Date.now(),
      });
      return;
    }
    awaitingHeight.current = false;
    pendingHeights.current.clear();
    applyKeyboard(nextHeight);
  };

  const reportBlur = (fieldId: string) => {
    if (focusedField.current !== fieldId) return;
    focusedField.current = "";
    blurGraceField.current = fieldId;
    pendingHeights.current.delete(fieldId);
    pendingHeights.current.delete("");
    clearBlurTimer();
    blurTimer.current = setTimeout(() => {
      blurTimer.current = null;
      if (!alive.current || focusedField.current) return;
      blurGraceField.current = "";
      pendingHeights.current.clear();
      applyKeyboard(0);
    }, BLUR_FALLBACK_MS);
  };

  useEffect(() => {
    alive.current = true;
    const keyboardChanged = ({ height }: { height: number }) =>
      reportHeight(height);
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
      alive.current = false;
      clearBlurTimer();
      pendingHeights.current.clear();
      Taro.offKeyboardHeightChange?.(keyboardChanged);
      Taro.offWindowResize?.(
        resized as unknown as Parameters<typeof Taro.offWindowResize>[0],
      );
    };
  }, []);

  const fieldProps = (fieldId: string) => ({
    onFocus: (event: { detail?: { height?: number } }) => {
      const height = event?.detail?.height;
      reportFocus(height && height > 0 ? height : undefined, fieldId);
    },
    onBlur: () => {
      reportBlur(fieldId);
    },
    onKeyboardHeightChange: (event: { detail?: { height?: number } }) => {
      reportHeight(event?.detail?.height, fieldId);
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
    fieldProps,
  };
}
