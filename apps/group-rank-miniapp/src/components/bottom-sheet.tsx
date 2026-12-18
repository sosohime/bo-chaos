import {
  createContext,
  useContext,
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Form,
  Input,
  RootPortal,
  ScrollView,
  Textarea,
  View,
} from "@tarojs/components";
import Taro from "@tarojs/taro";
import {
  sheetViewportHeight,
  keyboardSheetLayout,
} from "../lib/sheet-viewport";
import { paletteStyle } from "../lib/palette";
import { FrameAccent, FrameTheme } from "./page-frame";
import { useViewport, viewportStyle } from "../lib/viewport";

const KeyboardContext = createContext<{
  reportFocus: (height?: number, fieldId?: string) => void;
  reportHeight: (height?: number, fieldId?: string) => void;
  reportBlur: (fieldId: string) => void;
  releaseField: (fieldId: string) => void;
}>({
  reportFocus: () => {},
  reportHeight: () => {},
  reportBlur: () => {},
  releaseField: () => {},
});
let fieldSequence = 0;
const SheetMeasureContext = createContext<() => void>(() => {});
export const useSheetLayout = () => useContext(SheetMeasureContext);

function useSheetKeyboardField() {
  const { reportFocus, reportHeight, reportBlur, releaseField } =
    useContext(KeyboardContext);
  const [id] = useState(() => `sheet-field-${++fieldSequence}`);
  const releaseRef = useRef(releaseField);
  releaseRef.current = releaseField;
  useEffect(() => () => releaseRef.current(id), [id]);
  return {
    id,
    reportFocus: (height?: number) => reportFocus(height, id),
    reportHeight: (height?: number) => reportHeight(height, id),
    reportBlur: () => reportBlur(id),
  };
}

/** Sheet inputs leave all keyboard movement to their shared viewport owner. */
export function SheetInput({
  onFocus,
  onBlur,
  onKeyboardHeightChange,
  ...props
}: ComponentProps<typeof Input>) {
  const { id, reportFocus, reportHeight, reportBlur } = useSheetKeyboardField();
  return (
    <View className="sheet-input" id={id}>
      <Input
        {...props}
        className={`sheet-native-input ${props.className || ""}`}
        adjustPosition={false}
        holdKeyboard
        cursorSpacing={16}
        confirmType="done"
        onFocus={(event) => {
          reportFocus(
            event.detail.height > 0 ? event.detail.height : undefined,
          );
          onFocus?.(event);
        }}
        onBlur={(event) => {
          reportBlur();
          onBlur?.(event);
        }}
        onKeyboardHeightChange={(event) => {
          reportHeight(event.detail.height);
          onKeyboardHeightChange?.(event);
        }}
      />
    </View>
  );
}

export function SheetTextarea({
  onFocus,
  onBlur,
  onKeyboardHeightChange,
  ...props
}: ComponentProps<typeof Textarea>) {
  const { id, reportFocus, reportHeight, reportBlur } = useSheetKeyboardField();
  return (
    <View id={id}>
      <Textarea
        {...props}
        adjustPosition={false}
        holdKeyboard
        fixed
        showConfirmBar={false}
        cursorSpacing={16}
        disableDefaultPadding
        onFocus={(event) => {
          reportFocus(
            event.detail.height > 0 ? event.detail.height : undefined,
          );
          onFocus?.(event);
        }}
        onBlur={(event) => {
          reportBlur();
          onBlur?.(event);
        }}
        onKeyboardHeightChange={(event) => {
          reportHeight(event.detail.height);
          onKeyboardHeightChange?.(event);
        }}
      />
    </View>
  );
}

function windowMetrics() {
  try {
    return (
      Taro.getWindowInfo?.() || {
        windowHeight: 0,
        windowWidth: 0,
        statusBarHeight: 0,
      }
    );
  } catch {
    return { windowHeight: 0, windowWidth: 0, statusBarHeight: 0 };
  }
}

const PENDING_HEIGHT_TTL_MS = 500;
const BLUR_FALLBACK_MS = 120;

/** PageFrame freezes the background; this owner fits controls above the keyboard. */
export default function BottomSheet({
  children,
  header,
  footer,
  onSubmit,
  bodyScrollTop,
  bodyScrollIntoView,
  onBodyScroll,
  className = "",
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  onSubmit?: ComponentProps<typeof Form>["onSubmit"];
  className?: string;
  bodyScrollTop?: number;
  bodyScrollIntoView?: string;
  onBodyScroll?: ComponentProps<typeof ScrollView>["onScroll"];
}) {
  const theme = useContext(FrameTheme);
  const accent = useContext(FrameAccent);
  const [sheetId] = useState(() => `sheet-layout-${++fieldSequence}`);
  const [naturalHeight, setNaturalHeight] = useState<number | null>(null);

  const [metrics, setMetrics] = useState(windowMetrics);
  const viewport = useViewport();
  const frame = viewportStyle(viewport);
  const capsuleBottom = (() => {
    try {
      return Taro.getMenuButtonBoundingClientRect?.()?.bottom || 0;
    } catch {
      return 0;
    }
  })();
  const resting = useRef(metrics);
  const metricsRef = useRef(metrics);
  const [keyboard, setKeyboard] = useState(0);
  const keyboardRef = useRef(0);
  const [focusAnchor, setFocusAnchor] = useState("");
  const focusedField = useRef("");
  const awaitingHeight = useRef(false);
  const blurGraceField = useRef("");
  const releasedFields = useRef(new Set<string>());
  const pendingHeights = useRef(
    new Map<string, { height: number; at: number }>(),
  );
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);
  const scrollIntent = useRef(0);
  const keyboardEpoch = useRef(0);
  const clearBlurTimer = () => {
    if (blurTimer.current !== null) {
      clearTimeout(blurTimer.current);
      blurTimer.current = null;
    }
  };
  const revealFocus = (fieldId: string, epoch: number) => {
    const intent = ++scrollIntent.current;
    setFocusAnchor("");
    const reveal = () => {
      if (
        alive.current &&
        intent === scrollIntent.current &&
        focusedField.current === fieldId &&
        keyboardEpoch.current === epoch &&
        keyboardRef.current > 0
      )
        setFocusAnchor(fieldId);
    };
    if (typeof Taro.nextTick === "function") Taro.nextTick(reveal);
    else void Promise.resolve().then(reveal);
  };
  const checkFocusVisibility = useCallback(() => {
    if (typeof Taro.createSelectorQuery !== "function") return;
    const fieldId = focusedField.current;
    const epoch = keyboardEpoch.current;
    if (!alive.current || keyboardRef.current <= 0 || !fieldId) return;
    const query = Taro.createSelectorQuery();
    query.select(`#${sheetId}-body`).boundingClientRect();
    query.select(`#${fieldId}`).boundingClientRect();
    query.exec((boxes) => {
      if (
        !alive.current ||
        keyboardRef.current <= 0 ||
        focusedField.current !== fieldId ||
        keyboardEpoch.current !== epoch
      )
        return;
      const [body, field] = boxes as ({ top: number; bottom: number } | null)[];
      if (
        body &&
        field &&
        Number.isFinite(body.top) &&
        Number.isFinite(body.bottom) &&
        Number.isFinite(field.top) &&
        Number.isFinite(field.bottom) &&
        (field.bottom > body.bottom + 1 || field.top < body.top - 1)
      )
        revealFocus(fieldId, epoch);
    });
  }, [sheetId]);
  const scheduleFocusCheck = useCallback(() => {
    if (typeof Taro.createSelectorQuery !== "function") return;
    const run = () => {
      if (alive.current) checkFocusVisibility();
    };
    if (typeof Taro.nextTick === "function") Taro.nextTick(run);
    else void Promise.resolve().then(run);
  }, [checkFocusVisibility]);
  const measure = useCallback(() => {
    if (typeof Taro.createSelectorQuery !== "function") {
      setNaturalHeight(0);
      return;
    }
    Taro.nextTick(() => {
      if (!alive.current) return;
      // A footer error/spinner or focus change can clip the active field while
      // the keyboard stays open. Reveal only if the field is actually clipped;
      // never overwrite the measured resting height with compact keyboard sizes.
      if (keyboardRef.current > 0) {
        checkFocusVisibility();
        return;
      }
      const query = Taro.createSelectorQuery();
      for (const part of ["header", "content", "footer"])
        query.select(`#${sheetId}-${part}`).boundingClientRect();
      query.exec((boxes) => {
        if (!alive.current || keyboardRef.current > 0) return;
        const total = boxes.reduce(
          (sum: number, box: { height?: number } | null) =>
            sum + (box?.height || 0),
          1,
        );
        if (total > 1)
          setNaturalHeight((previous) =>
            Math.ceil(total) === previous ? previous : Math.ceil(total),
          );
      });
    });
  }, [checkFocusVisibility, sheetId]);
  useLayoutEffect(measure);

  const applyKeyboard = (nextHeight: number) => {
    const heightChanged = nextHeight !== keyboardRef.current;
    const next = windowMetrics();
    const windowChanged =
      next.windowHeight !== metricsRef.current.windowHeight ||
      next.windowWidth !== metricsRef.current.windowWidth ||
      next.statusBarHeight !== metricsRef.current.statusBarHeight;
    if (heightChanged) {
      keyboardRef.current = nextHeight;
      setKeyboard(nextHeight);
    }
    if (windowChanged) {
      metricsRef.current = next;
      setMetrics(next);
    }
    return { heightChanged, windowChanged };
  };
  const resetKeyboard = (keepFocus = false) => {
    clearBlurTimer();
    blurGraceField.current = "";
    if (!keepFocus) focusedField.current = "";
    pendingHeights.current.clear();
    ++keyboardEpoch.current;
    ++scrollIntent.current;
    setFocusAnchor("");
    applyKeyboard(0);
  };
  const reportFocus = (height?: number, fieldId?: string) => {
    if (fieldId && releasedFields.current.has(fieldId)) return;
    clearBlurTimer();
    blurGraceField.current = "";
    ++keyboardEpoch.current;
    const focusChanged = !!fieldId && fieldId !== focusedField.current;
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
    nextHeight ||= keyboardRef.current;
    pendingHeights.current.clear();
    const { heightChanged, windowChanged } = applyKeyboard(nextHeight);
    if (nextHeight > 0 && focusChanged && !heightChanged && !windowChanged)
      scheduleFocusCheck();
  };
  const reportHeight = (height?: number, fieldId?: string) => {
    if (fieldId && releasedFields.current.has(fieldId)) return;
    if (height === undefined) return;
    const nextHeight = Number.isFinite(height)
      ? Math.max(0, Math.round(height))
      : 0;
    if (!nextHeight) {
      if (fieldId && focusedField.current && focusedField.current !== fieldId)
        return;
      // A global close can still belong to the previous keyboard.
      resetKeyboard(!fieldId && awaitingHeight.current);
      return;
    }
    if (!focusedField.current) {
      // Positive height without an active owner cannot lift or reopen the sheet;
      // cache briefly for height-before-focus hosts, ignoring duplicate heights
      // from a field currently in its blur grace window.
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
    if (releasedFields.current.has(fieldId) || focusedField.current !== fieldId)
      return;
    focusedField.current = "";
    blurGraceField.current = fieldId;
    pendingHeights.current.delete(fieldId);
    pendingHeights.current.delete("");
    ++keyboardEpoch.current;
    ++scrollIntent.current;
    clearBlurTimer();
    blurTimer.current = setTimeout(() => {
      blurTimer.current = null;
      if (!alive.current || focusedField.current) return;
      blurGraceField.current = "";
      pendingHeights.current.clear();
      ++keyboardEpoch.current;
      ++scrollIntent.current;
      setFocusAnchor("");
      applyKeyboard(0);
    }, BLUR_FALLBACK_MS);
  };
  const releaseField = (fieldId: string) => {
    releasedFields.current.add(fieldId);
    pendingHeights.current.delete(fieldId);
    if (
      !alive.current ||
      (focusedField.current !== fieldId && blurGraceField.current !== fieldId)
    )
      return;
    resetKeyboard();
  };
  const dismissKeyboard = () => {
    if (keyboardRef.current <= 0) return;
    const hide = Taro.hideKeyboard;
    if (typeof hide !== "function") {
      resetKeyboard();
      return;
    }
    const epoch = keyboardEpoch.current;
    let result: unknown;
    try {
      result = hide();
    } catch {
      return;
    }
    void Promise.resolve(result)
      .then(() => {
        if (!alive.current || keyboardEpoch.current !== epoch) return;
        if (keyboardRef.current > 0) resetKeyboard();
      })
      .catch(() => {});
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
      if (
        size.windowHeight === metricsRef.current.windowHeight &&
        size.windowWidth === metricsRef.current.windowWidth
      )
        return;
      if (
        size.windowWidth !== resting.current.windowWidth ||
        size.windowHeight > resting.current.windowHeight
      )
        resting.current = { ...resting.current, ...size };
      metricsRef.current = { ...metricsRef.current, ...size };
      setMetrics(metricsRef.current);
    };
    Taro.onKeyboardHeightChange?.(keyboardChanged);
    Taro.onWindowResize?.(resized);
    return () => {
      alive.current = false;
      clearBlurTimer();
      pendingHeights.current.clear();
      ++scrollIntent.current;
      // A held keyboard must close with its sheet, rather than survive a dismissed portal.
      if (keyboardRef.current > 0)
        void Promise.resolve(Taro.hideKeyboard?.()).catch(() => {});
      Taro.offKeyboardHeightChange?.(keyboardChanged);
      // Taro 4 types offWindowResize with a generic callback, unlike its paired on API.
      Taro.offWindowResize?.(
        resized as unknown as Parameters<typeof Taro.offWindowResize>[0],
      );
    };
  }, []);
  const height = sheetViewportHeight(
    resting.current.windowHeight,
    metrics.windowHeight,
    keyboard,
  );
  const keyboardInset = Math.max(0, metrics.windowHeight - height);
  const classes = className.split(" ");
  const preferredHeight = classes.includes("score-sheet")
    ? 280
    : classes.includes("recommendation-compose-sheet")
      ? 300
      : classes.includes("proxy-sheet")
        ? 340
        : 360;
  const fitted = keyboardSheetLayout(
    height,
    viewport.canvas,
    metrics.statusBarHeight || 0,
    preferredHeight,
    capsuleBottom,
  );
  const normalPreferredHeight = classes.includes("score-sheet")
    ? 400
    : classes.includes("proxy-sheet")
      ? 480
      : 620;
  const normalHeight = Math.min(
    height * 0.82,
    naturalHeight || (normalPreferredHeight * viewport.canvas) / 375,
  );
  const visibleSheetHeight = keyboard > 0 ? fitted.height : normalHeight;
  const style = {
    ...frame,
    "--sheet-safe-top": `${metrics.statusBarHeight || 0}px`,
    "--sheet-keyboard-inset": `${keyboardInset}px`,
    "--sheet-height": `${visibleSheetHeight + keyboardInset}px`,
    "--sheet-capsule-clearance":
      keyboard > 0 && fitted.overlapsCapsule
        ? frame["--page-capsule-clearance" as keyof CSSProperties]
        : "0px",
  } as CSSProperties;
  const content = (
    <>
      <View id={`${sheetId}-header`} className="profile-sheet-header">
        {header}
      </View>
      <ScrollView
        id={`${sheetId}-body`}
        className="profile-sheet-body"
        scrollY
        scrollTop={bodyScrollTop}
        onScroll={onBodyScroll}
        scrollIntoView={focusAnchor || bodyScrollIntoView}
        scrollWithAnimation={false}
      >
        <View id={`${sheetId}-content`} className="profile-sheet-content">
          {children}
        </View>
      </ScrollView>
      {footer && (
        <View id={`${sheetId}-footer`} className="profile-sheet-footer">
          {footer}
        </View>
      )}
    </>
  );
  const sheetClass = `profile-sheet ${naturalHeight !== null ? "profile-sheet-ready" : ""} ${className}`;
  return (
    <RootPortal>
      <View
        className={`profile-mask theme--${theme} ${keyboard > 0 ? "profile-keyboard-open" : ""}`}
        style={{ ...style, ...paletteStyle(accent) }}
      >
        <View
          className="profile-backdrop"
          catchMove
          onClick={dismissKeyboard}
        />
        <KeyboardContext.Provider
          value={{ reportFocus, reportHeight, reportBlur, releaseField }}
        >
          <SheetMeasureContext.Provider value={measure}>
            {onSubmit ? (
              <Form className="profile-sheet-form" onSubmit={onSubmit}>
                <View className={sheetClass}>{content}</View>
              </Form>
            ) : (
              <View className={sheetClass}>{content}</View>
            )}
          </SheetMeasureContext.Provider>
        </KeyboardContext.Provider>
      </View>
    </RootPortal>
  );
}
