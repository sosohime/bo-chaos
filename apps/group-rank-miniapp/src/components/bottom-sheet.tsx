import {
  createContext,
  useContext,
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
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
import { topSheetLayout } from "../lib/sheet-viewport";
import { paletteStyle } from "../lib/palette";
import { FrameAccent, FrameTheme } from "./page-frame";
import { useViewport, viewportStyle } from "../lib/viewport";

const noop = () => {};
let sheetSequence = 0;
const SheetMeasureContext = createContext<() => void>(noop);
export const useSheetLayout = () => useContext(SheetMeasureContext);

/** Top-placed sheet inputs stay above the keyboard with zero sheet movement. */
export function SheetInput(props: ComponentProps<typeof Input>) {
  return (
    <View className="sheet-input">
      <Input
        {...props}
        className={`sheet-native-input ${props.className || ""}`}
        adjustPosition={false}
        cursorSpacing={16}
        confirmType="done"
      />
    </View>
  );
}

/** Static-sheet textarea stays outside ScrollView and matches its fixed portal ancestor. */
export function SheetTextarea(props: ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      {...props}
      adjustPosition={false}
      fixed
      showConfirmBar={false}
      cursorSpacing={16}
      disableDefaultPadding
    />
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

function hideNativeKeyboard() {
  try {
    void Promise.resolve(Taro.hideKeyboard?.()).catch(() => {});
  } catch {
    // Ignore hosts without hideKeyboard support.
  }
}

/** Portal sheet: bottom-anchored for display lists, top-anchored (zero-reflow) for inputs. */
export default function BottomSheet({
  children,
  header,
  footer,
  onSubmit,
  bodyScrollTop,
  bodyScrollIntoView,
  onBodyScroll,
  className = "",
  placement = "bottom",
  scrollable = true,
  fixedHeight = false,
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  onSubmit?: ComponentProps<typeof Form>["onSubmit"];
  className?: string;
  bodyScrollTop?: number;
  bodyScrollIntoView?: string;
  onBodyScroll?: ComponentProps<typeof ScrollView>["onScroll"];
  placement?: "bottom" | "top";
  scrollable?: boolean;
  fixedHeight?: boolean;
}) {
  const theme = useContext(FrameTheme);
  const accent = useContext(FrameAccent);
  const [sheetId] = useState(() => `sheet-layout-${++sheetSequence}`);
  const [naturalHeight, setNaturalHeight] = useState<number | null>(null);
  const [metrics, setMetrics] = useState(windowMetrics);
  const metricsRef = useRef(metrics);
  const restingRef = useRef(metrics);
  const alive = useRef(true);
  const viewport = useViewport();
  const frame = viewportStyle(viewport);
  const capsuleBottom = (() => {
    try {
      return Taro.getMenuButtonBoundingClientRect?.()?.bottom || 0;
    } catch {
      return 0;
    }
  })();

  const isTop = placement === "top";
  const needsMeasure = scrollable && !(isTop && fixedHeight);

  const measure = useCallback(() => {
    if (!needsMeasure) return;
    if (typeof Taro.createSelectorQuery !== "function") {
      setNaturalHeight(0);
      return;
    }
    Taro.nextTick(() => {
      if (!alive.current) return;
      const query = Taro.createSelectorQuery();
      for (const part of ["header", "content", "footer"])
        query.select(`#${sheetId}-${part}`).boundingClientRect();
      query.exec((boxes) => {
        if (!alive.current) return;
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
  }, [needsMeasure, sheetId]);
  useLayoutEffect(measure);

  useEffect(() => {
    alive.current = true;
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
        size.windowWidth !== restingRef.current.windowWidth ||
        size.windowHeight > restingRef.current.windowHeight
      )
        restingRef.current = { ...restingRef.current, ...size };
      metricsRef.current = { ...metricsRef.current, ...size };
      setMetrics(metricsRef.current);
    };
    Taro.onWindowResize?.(resized);
    return () => {
      alive.current = false;
      if (isTop) hideNativeKeyboard();
      Taro.offWindowResize?.(
        resized as unknown as Parameters<typeof Taro.offWindowResize>[0],
      );
    };
  }, [isTop]);

  const classes = className.split(" ");
  const fallbackPreferred = classes.includes("score-sheet")
    ? 360
    : classes.includes("proxy-sheet")
      ? 420
      : 620;
  const fallbackHeight = (fallbackPreferred * viewport.canvas) / 375;

  const topLayout = topSheetLayout(
    restingRef.current.windowHeight || metrics.windowHeight,
    metrics.statusBarHeight || 0,
    capsuleBottom,
    metrics.windowHeight,
  );
  const bottomHeight = Math.min(
    (metrics.windowHeight || 0) * 0.82,
    naturalHeight || fallbackHeight,
  );
  const topScrollHeight = fixedHeight
    ? Math.min(topLayout.maxHeight, 360)
    : Math.min(topLayout.maxHeight, naturalHeight || fallbackHeight);

  const style: Record<string, string> = {
    ...(frame as Record<string, string>),
    "--sheet-safe-top": `${metrics.statusBarHeight || 0}px`,
  };
  if (isTop) {
    style["--sheet-top-offset"] = `${topLayout.top}px`;
    style["--sheet-bottom-offset"] = `${topLayout.bottom}px`;
    style["--sheet-max-height"] = `${topLayout.maxHeight}px`;
    style["--sheet-capsule-clearance"] = topLayout.overlapsCapsule
      ? (frame as Record<string, string>)["--page-capsule-clearance"] || "0px"
      : "0px";
    if (scrollable) style["--sheet-height"] = `${topScrollHeight}px`;
  } else {
    style["--sheet-height"] = `${bottomHeight}px`;
  }

  const content = (
    <>
      <View id={`${sheetId}-header`} className="profile-sheet-header">
        {header}
      </View>
      {scrollable ? (
        <ScrollView
          id={`${sheetId}-body`}
          className="profile-sheet-body"
          scrollY
          scrollTop={bodyScrollTop}
          onScroll={onBodyScroll}
          scrollIntoView={bodyScrollIntoView}
          scrollWithAnimation={false}
        >
          <View id={`${sheetId}-content`} className="profile-sheet-content">
            {children}
          </View>
        </ScrollView>
      ) : (
        <View className="profile-sheet-static-body">
          <View id={`${sheetId}-content`} className="profile-sheet-content">
            {children}
          </View>
        </View>
      )}
      {footer && (
        <View id={`${sheetId}-footer`} className="profile-sheet-footer">
          {footer}
        </View>
      )}
    </>
  );

  const ready = !needsMeasure || naturalHeight !== null;
  const sheetClass = `profile-sheet ${isTop ? "profile-sheet-top" : ""} ${isTop && scrollable ? "profile-sheet-scroll" : ""} ${ready ? "profile-sheet-ready" : ""} ${className}`;
  return (
    <RootPortal>
      <View
        className={`profile-mask ${isTop ? "profile-mask-top" : ""} theme--${theme}`}
        style={{ ...style, ...paletteStyle(accent) }}
      >
        <View
          className="profile-backdrop"
          catchMove
          onClick={isTop ? hideNativeKeyboard : undefined}
        />
        <SheetMeasureContext.Provider value={measure}>
          {onSubmit ? (
            <Form className="profile-sheet-form" onSubmit={onSubmit}>
              <View className={sheetClass}>{content}</View>
            </Form>
          ) : (
            <View className={sheetClass}>{content}</View>
          )}
        </SheetMeasureContext.Provider>
      </View>
    </RootPortal>
  );
}
