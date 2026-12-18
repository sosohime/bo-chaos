import { useEffect, useRef, useState } from "react";
import Taro from "@tarojs/taro";
import { sheetViewportHeight } from "./sheet-viewport";

const PENDING_TTL = 500;
const BLUR_DELAY = 120;

function windowHeight() {
  try {
    return Math.max(0, Taro.getWindowInfo?.()?.windowHeight || 0);
  } catch {
    return 0;
  }
}

/** Lightweight keyboard inset tracker for normal-page fixed action docks (Create page). */
export function usePageKeyboard() {
  const [viewport, setViewport] = useState(() => ({
    window: windowHeight(),
    keyboard: 0,
  }));
  const resting = useRef(viewport.window);
  const keyboardRef = useRef(0);
  const focused = useRef("");
  const awaiting = useRef(false);
  const blurGrace = useRef("");
  const pending = useRef(new Map<string, { height: number; at: number }>());
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearBlur = () => {
    if (blurTimer.current !== null) {
      clearTimeout(blurTimer.current);
      blurTimer.current = null;
    }
  };

  const applyKeyboard = (height: number) => {
    const nextHeight = Number.isFinite(height)
      ? Math.max(0, Math.round(height))
      : 0;
    keyboardRef.current = nextHeight;
    const current = windowHeight();
    resting.current = Math.max(resting.current, current);
    setViewport((prev) =>
      prev.window === current && prev.keyboard === nextHeight
        ? prev
        : { window: current, keyboard: nextHeight },
    );
  };

  const reset = () => {
    clearBlur();
    focused.current = "";
    awaiting.current = false;
    blurGrace.current = "";
    pending.current.clear();
    resting.current = windowHeight();
    applyKeyboard(0);
  };

  useEffect(() => {
    const keyboardChanged = ({ height }: { height: number }) => {
      if (height <= 0) {
        clearBlur();
        blurGrace.current = "";
        pending.current.clear();
        if (!awaiting.current) focused.current = "";
        applyKeyboard(0);
        return;
      }
      if (focused.current) {
        awaiting.current = false;
        pending.current.clear();
        applyKeyboard(height);
      } else if (!blurGrace.current) {
        pending.current.set("", {
          height: Math.round(height),
          at: Date.now(),
        });
      }
    };
    const resized = ({
      size,
    }: {
      size: { windowHeight: number; windowWidth: number };
    }) => {
      resting.current = Math.max(resting.current, size.windowHeight);
      setViewport((prev) => ({ ...prev, window: size.windowHeight }));
    };
    Taro.onKeyboardHeightChange?.(keyboardChanged);
    Taro.onWindowResize?.(resized);
    return () => {
      clearBlur();
      Taro.offKeyboardHeightChange?.(keyboardChanged);
      Taro.offWindowResize?.(
        resized as unknown as Parameters<typeof Taro.offWindowResize>[0],
      );
    };
  }, []);

  const fieldProps = (fieldId: string) => ({
    onFocus: (event: { detail?: { height?: number } }) => {
      clearBlur();
      blurGrace.current = "";
      focused.current = fieldId;
      const raw = event?.detail?.height;
      let nextHeight =
        raw !== undefined && Number.isFinite(raw) && raw > 0
          ? Math.round(raw)
          : 0;
      if (!nextHeight) {
        const now = Date.now();
        const byField = pending.current.get(fieldId);
        const global = pending.current.get("");
        const chosen =
          byField && now - byField.at <= PENDING_TTL
            ? byField
            : global && now - global.at <= PENDING_TTL
              ? global
              : undefined;
        if (chosen) nextHeight = chosen.height;
      }
      pending.current.clear();
      awaiting.current = !nextHeight;
      applyKeyboard(nextHeight || keyboardRef.current);
    },
    onBlur: () => {
      if (focused.current !== fieldId) return;
      focused.current = "";
      awaiting.current = false;
      blurGrace.current = fieldId;
      pending.current.delete(fieldId);
      pending.current.delete("");
      clearBlur();
      blurTimer.current = setTimeout(() => {
        blurTimer.current = null;
        if (focused.current) return;
        blurGrace.current = "";
        pending.current.delete(fieldId);
        pending.current.delete("");
        applyKeyboard(0);
      }, BLUR_DELAY);
    },
    onKeyboardHeightChange: (event: { detail?: { height?: number } }) => {
      const height = event?.detail?.height;
      if (height === undefined) return;
      if (height <= 0) {
        pending.current.delete(fieldId);
        if (focused.current === fieldId) {
          clearBlur();
          blurGrace.current = "";
          if (!awaiting.current) focused.current = "";
          applyKeyboard(0);
        } else if (!focused.current && blurGrace.current === fieldId) {
          clearBlur();
          blurGrace.current = "";
          pending.current.delete("");
          applyKeyboard(0);
        }
        return;
      }
      if (focused.current === fieldId) {
        clearBlur();
        awaiting.current = false;
        pending.current.clear();
        applyKeyboard(height);
      } else if (blurGrace.current !== fieldId) {
        pending.current.set(fieldId, {
          height: Math.round(height),
          at: Date.now(),
        });
      }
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
