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
import { useKeyboardOwner } from "../lib/keyboard-owner";

const noop = () => {};
const KeyboardContext = createContext<{
  reportIntent: (fieldId: string) => void;
  cancelIntent: (fieldId: string) => void;
  reportFocus: (height?: number, fieldId?: string) => void;
  confirmInput: (fieldId: string) => void;
  reportHeight: (height?: number, fieldId?: string) => void;
  reportBlur: (fieldId: string) => void;
  releaseField: (fieldId: string) => void;
}>({
  reportIntent: noop,
  cancelIntent: noop,
  reportFocus: noop,
  confirmInput: noop,
  reportHeight: noop,
  reportBlur: noop,
  releaseField: noop,
});
let fieldSequence = 0;
const SheetMeasureContext = createContext<() => void>(noop);
export const useSheetLayout = () => useContext(SheetMeasureContext);

function useSheetFieldBindings<
  E extends {
    disabled?: boolean;
    onFocus?: (event: any) => void;
    onBlur?: (event: any) => void;
    onInput?: (event: any) => void;
    onClick?: (event: any) => void;
    onKeyboardHeightChange?: (event: any) => void;
  },
>(props: E) {
  const ctx = useContext(KeyboardContext);
  const [id] = useState(() => `sheet-field-${++fieldSequence}`);
  const releaseRef = useRef(ctx.releaseField);
  releaseRef.current = ctx.releaseField;
  useEffect(() => () => releaseRef.current(id), [id]);
  return {
    wrapper: {
      id,
      onTouchStart: () => {
        if (!props.disabled) ctx.reportIntent(id);
      },
      onTouchCancel: () => ctx.cancelIntent(id),
    },
    field: {
      ...props,
      onClick: (event: any) => {
        if (!props.disabled) ctx.reportIntent(id);
        if (props.onClick) props.onClick(event);
      },
      onFocus: (event: any) => {
        ctx.reportFocus(
          event.detail.height > 0 ? event.detail.height : undefined,
          id,
        );
        if (props.onFocus) props.onFocus(event);
      },
      onInput: (event: any) => {
        ctx.confirmInput(id);
        if (props.onInput) props.onInput(event);
      },
      onBlur: (event: any) => {
        ctx.reportBlur(id);
        if (props.onBlur) props.onBlur(event);
      },
      onKeyboardHeightChange: (event: any) => {
        ctx.reportHeight(event.detail.height, id);
        if (props.onKeyboardHeightChange) props.onKeyboardHeightChange(event);
      },
    },
  };
}

/** Sheet inputs leave all keyboard movement to their shared viewport owner. */
export function SheetInput(props: ComponentProps<typeof Input>) {
  const { wrapper, field } = useSheetFieldBindings(props);
  return (
    <View className="sheet-input" {...wrapper}>
      <Input
        {...field}
        className={`sheet-native-input ${props.className || ""}`}
        adjustPosition={false}
        holdKeyboard
        cursorSpacing={16}
        confirmType="done"
      />
    </View>
  );
}

export function SheetTextarea(props: ComponentProps<typeof Textarea>) {
  const { wrapper, field } = useSheetFieldBindings(props);
  return (
    <View {...wrapper}>
      <Textarea
        {...field}
        adjustPosition={false}
        holdKeyboard
        fixed
        showConfirmBar={false}
        cursorSpacing={16}
        disableDefaultPadding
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
  const [focusAnchor, setFocusAnchor] = useState("");
  const scrollIntent = useRef(0);
  const scheduleFocusCheckRef = useRef(() => {});
  const owner = useKeyboardOwner({
    applyHeight: (nextHeight) => {
      const heightChanged = nextHeight !== owner.keyboard;
      const next = windowMetrics();
      const windowChanged =
        next.windowHeight !== metricsRef.current.windowHeight ||
        next.windowWidth !== metricsRef.current.windowWidth ||
        next.statusBarHeight !== metricsRef.current.statusBarHeight;
      if (heightChanged) setKeyboard(nextHeight);
      if (windowChanged) {
        metricsRef.current = next;
        setMetrics(next);
      }
      return { heightChanged, windowChanged };
    },
    onReset: () => {
      ++scrollIntent.current;
      setFocusAnchor("");
    },
    onBlurStart: () => {
      ++scrollIntent.current;
    },
    onFocusStable: () => scheduleFocusCheckRef.current(),
  });
  const revealFocus = useCallback(
    (fieldId: string, epoch: number) => {
      const intent = ++scrollIntent.current;
      setFocusAnchor("");
      const reveal = () => {
        if (
          owner.alive &&
          intent === scrollIntent.current &&
          owner.focused === fieldId &&
          owner.epoch === epoch &&
          owner.keyboard > 0
        )
          setFocusAnchor(fieldId);
      };
      if (typeof Taro.nextTick === "function") Taro.nextTick(reveal);
      else void Promise.resolve().then(reveal);
    },
    [owner],
  );
  const checkFocusVisibility = useCallback(() => {
    if (typeof Taro.createSelectorQuery !== "function") return;
    const fieldId = owner.focused;
    const epoch = owner.epoch;
    if (!owner.alive || owner.keyboard <= 0 || !fieldId) return;
    const query = Taro.createSelectorQuery();
    query.select(`#${sheetId}-body`).boundingClientRect();
    query.select(`#${fieldId}`).boundingClientRect();
    query.exec((boxes) => {
      if (
        !owner.alive ||
        owner.keyboard <= 0 ||
        owner.focused !== fieldId ||
        owner.epoch !== epoch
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
  }, [owner, revealFocus, sheetId]);
  const scheduleFocusCheck = useCallback(() => {
    if (typeof Taro.createSelectorQuery !== "function") return;
    const run = () => {
      if (owner.alive) checkFocusVisibility();
    };
    if (typeof Taro.nextTick === "function") Taro.nextTick(run);
    else void Promise.resolve().then(run);
  }, [checkFocusVisibility, owner]);
  scheduleFocusCheckRef.current = scheduleFocusCheck;
  const measure = useCallback(() => {
    if (typeof Taro.createSelectorQuery !== "function") {
      setNaturalHeight(0);
      return;
    }
    Taro.nextTick(() => {
      if (!owner.alive) return;
      // A footer error/spinner or focus change can clip the active field while
      // the keyboard stays open. Reveal only if the field is actually clipped;
      // never overwrite the measured resting height with compact keyboard sizes.
      if (owner.keyboard > 0) {
        checkFocusVisibility();
        return;
      }
      const query = Taro.createSelectorQuery();
      for (const part of ["header", "content", "footer"])
        query.select(`#${sheetId}-${part}`).boundingClientRect();
      query.exec((boxes) => {
        if (!owner.alive || owner.keyboard > 0) return;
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
  }, [checkFocusVisibility, owner, sheetId]);
  useLayoutEffect(measure);

  const dismissKeyboard = () => {
    if (owner.keyboard <= 0) {
      owner.clearIntent();
      return;
    }
    const hide = Taro.hideKeyboard;
    if (typeof hide !== "function") {
      owner.reset();
      return;
    }
    const epoch = owner.epoch;
    let result: unknown;
    try {
      result = hide();
    } catch {
      return;
    }
    void Promise.resolve(result)
      .then(() => {
        if (!owner.alive || owner.epoch !== epoch) return;
        if (owner.keyboard > 0) owner.reset();
      })
      .catch(() => {});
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
      owner.dispose();
      ++scrollIntent.current;
      // A held keyboard must close with its sheet, rather than survive a dismissed portal.
      if (owner.keyboard > 0)
        void Promise.resolve(Taro.hideKeyboard?.()).catch(() => {});
      Taro.offKeyboardHeightChange?.(keyboardChanged);
      // Taro 4 types offWindowResize with a generic callback, unlike its paired on API.
      Taro.offWindowResize?.(
        resized as unknown as Parameters<typeof Taro.offWindowResize>[0],
      );
    };
  }, [owner]);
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
        <KeyboardContext.Provider value={owner}>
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
