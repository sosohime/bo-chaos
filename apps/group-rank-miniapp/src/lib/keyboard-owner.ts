import { useRef } from "react";

const PENDING_TTL = 500;
const INTENT_TTL = 1000;
const BLUR_DELAY = 120;

export type KeyboardApplyResult = {
  heightChanged?: boolean;
  windowChanged?: boolean;
};

export type KeyboardOwnerHooks = {
  applyHeight: (nextHeight: number) => KeyboardApplyResult | void;
  onReset?: () => void;
  onBlurStart?: () => void;
  onFocusStable?: () => void;
};

/** Shared focus + touch-intent keyboard owner for portal sheets and fixed page docks. */
export function useKeyboardOwner(hooks: KeyboardOwnerHooks) {
  const cbs = useRef(hooks);
  cbs.current = hooks;

  const owner = useRef<ReturnType<typeof createOwner> | null>(null);
  function createOwner() {
    let keyboard = 0;
    let focused = "";
    let awaiting = false;
    let intentId = "";
    let intentAt = 0;
    let intentHeightField = "";
    let intentTimer: ReturnType<typeof setTimeout> | null = null;
    let blurGrace = "";
    let blurTimer: ReturnType<typeof setTimeout> | null = null;
    let epoch = 0;
    let alive = true;
    const released = new Set<string>();
    const pending = new Map<string, { height: number; at: number }>();

    const clearBlur = () => {
      if (blurTimer !== null) {
        clearTimeout(blurTimer);
        blurTimer = null;
      }
    };
    const clearIntentTimer = () => {
      if (intentTimer !== null) {
        clearTimeout(intentTimer);
        intentTimer = null;
      }
    };
    const clearIntent = () => {
      clearIntentTimer();
      intentId = "";
      intentAt = 0;
      intentHeightField = "";
    };
    const apply = (nextHeight: number) => {
      const result = cbs.current.applyHeight(nextHeight) || {};
      keyboard = nextHeight;
      return result;
    };
    const reset = (keepFocus?: boolean, keepIntent?: boolean) => {
      clearBlur();
      blurGrace = "";
      if (!keepFocus) {
        focused = "";
        awaiting = false;
      }
      if (!keepIntent) clearIntent();
      else {
        clearIntentTimer();
        intentHeightField = "";
      }
      pending.clear();
      ++epoch;
      if (cbs.current.onReset) cbs.current.onReset();
      apply(0);
    };
    const activeIntent = () => {
      if (!intentId) return "";
      if (Date.now() - intentAt > INTENT_TTL) {
        const shouldRollback = !focused && !!intentHeightField;
        clearIntent();
        if (shouldRollback) reset();
        return "";
      }
      return intentId;
    };
    const armRollback = (fieldId: string, token: number) => {
      clearIntentTimer();
      const delay = Math.max(0, intentAt + INTENT_TTL - Date.now());
      intentTimer = setTimeout(() => {
        intentTimer = null;
        if (alive && !focused && epoch === token && intentId === fieldId)
          reset();
      }, delay);
    };
    const reportIntent = (fieldId: string) => {
      if (released.has(fieldId) || focused === fieldId) return;
      if (activeIntent() === fieldId) {
        if (blurGrace === fieldId) blurGrace = "";
        return;
      }
      if (!focused && intentHeightField) reset();
      clearIntentTimer();
      intentId = fieldId;
      intentAt = Date.now();
      intentHeightField = "";
      if (blurGrace === fieldId) blurGrace = "";
    };
    const cancelIntent = (fieldId: string) => {
      if (intentId === fieldId && !intentHeightField) clearIntent();
    };
    const reportFocus = (height?: number, fieldId?: string) => {
      if (fieldId && released.has(fieldId)) return;
      const matchedIntent = !!fieldId && intentHeightField === fieldId;
      const alreadyConfirmed =
        !!fieldId && fieldId === focused && !awaiting && keyboard > 0;
      clearIntent();
      clearBlur();
      blurGrace = "";
      ++epoch;
      const focusChanged = !!fieldId && fieldId !== focused;
      if (fieldId) focused = fieldId;
      let nextHeight =
        height !== undefined && Number.isFinite(height) && height > 0
          ? Math.round(height)
          : 0;
      if (!nextHeight) {
        const now = Date.now();
        const byField = fieldId ? pending.get(fieldId) : undefined;
        const global = pending.get("");
        const chosen =
          byField && now - byField.at <= PENDING_TTL
            ? byField
            : global && now - global.at <= PENDING_TTL
              ? global
              : undefined;
        nextHeight = chosen ? chosen.height : 0;
      }
      if (!nextHeight && (matchedIntent || alreadyConfirmed) && keyboard > 0)
        nextHeight = keyboard;
      awaiting = !nextHeight;
      if (!nextHeight) nextHeight = keyboard;
      pending.clear();
      const result = apply(nextHeight);
      if (
        nextHeight > 0 &&
        focusChanged &&
        !result.heightChanged &&
        !result.windowChanged &&
        cbs.current.onFocusStable
      )
        cbs.current.onFocusStable();
    };
    const confirmInput = (fieldId: string) => {
      if (
        !released.has(fieldId) &&
        focused !== fieldId &&
        activeIntent() === fieldId
      )
        reportFocus(undefined, fieldId);
    };
    const reportHeight = (height?: number, fieldId?: string) => {
      if ((fieldId && released.has(fieldId)) || height === undefined) return;
      const nextHeight = Number.isFinite(height)
        ? Math.max(0, Math.round(height))
        : 0;
      if (!nextHeight) {
        if (fieldId && focused && focused !== fieldId) return;
        const currentIntent = activeIntent();
        if (fieldId && !focused && currentIntent && currentIntent !== fieldId)
          return;
        reset(
          !!focused && awaiting,
          !fieldId && !focused && !!currentIntent && !intentHeightField,
        );
        return;
      }
      if (!focused) {
        const currentIntent = activeIntent();
        if (
          currentIntent &&
          (fieldId ? fieldId === currentIntent : !blurGrace)
        ) {
          clearBlur();
          blurGrace = "";
          intentHeightField = currentIntent;
          pending.clear();
          apply(nextHeight);
          armRollback(currentIntent, epoch);
          return;
        }
        if (!blurGrace || (fieldId && fieldId !== blurGrace))
          pending.set(fieldId || "", { height: nextHeight, at: Date.now() });
        return;
      }
      if (fieldId && fieldId !== focused) {
        pending.set(fieldId, { height: nextHeight, at: Date.now() });
        return;
      }
      awaiting = false;
      pending.clear();
      apply(nextHeight);
    };
    const reportBlur = (fieldId: string) => {
      if (released.has(fieldId)) return;
      const wasFocused = focused === fieldId;
      const wasIntent = intentId === fieldId;
      if (!wasFocused && !wasIntent) return;
      if (wasFocused) {
        focused = "";
        awaiting = false;
      }
      if (wasIntent) clearIntent();
      blurGrace = fieldId;
      pending.delete(fieldId);
      pending.delete("");
      ++epoch;
      if (cbs.current.onBlurStart) cbs.current.onBlurStart();
      clearBlur();
      blurTimer = setTimeout(() => {
        blurTimer = null;
        if (!alive || focused || (activeIntent() && intentHeightField)) return;
        blurGrace = "";
        pending.clear();
        ++epoch;
        if (cbs.current.onReset) cbs.current.onReset();
        apply(0);
      }, BLUR_DELAY);
    };
    const releaseField = (fieldId: string) => {
      released.add(fieldId);
      pending.delete(fieldId);
      const ownedProvisional = !focused && intentHeightField === fieldId;
      if (intentId === fieldId) clearIntent();
      if (
        !alive ||
        (focused !== fieldId && blurGrace !== fieldId && !ownedProvisional)
      )
        return;
      reset();
    };
    return {
      get keyboard() {
        return keyboard;
      },
      get focused() {
        return focused;
      },
      get epoch() {
        return epoch;
      },
      get alive() {
        return alive;
      },
      mount: () => {
        alive = true;
      },
      dispose: () => {
        alive = false;
        clearBlur();
        clearIntent();
        pending.clear();
      },
      reset,
      clearIntent,
      reportIntent,
      cancelIntent,
      reportFocus,
      confirmInput,
      reportHeight,
      reportBlur,
      releaseField,
    };
  }
  if (!owner.current) owner.current = createOwner();
  return owner.current;
}
