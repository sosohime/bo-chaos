/** All dimensions are physical pixels returned by WeChat, never design pixels. */
export function sheetViewportHeight(
  restingHeight: number,
  windowHeight: number,
  keyboardHeight: number,
) {
  const rest = Math.max(0, restingHeight);
  const current = Math.max(0, windowHeight);
  const keyboard = Math.max(0, keyboardHeight);
  // Some Android hosts already resize the window. Apply keyboard occlusion once.
  return Math.max(0, Math.min(current, rest - keyboard));
}

/** Static keyboard-safe modal bounds anchored above iOS/Android keyboards with zero reflow. */
export function topSheetLayout(
  windowHeight: number,
  statusBarHeight: number,
  capsuleBottom: number,
  currentHeight = windowHeight,
) {
  const status = Math.max(0, statusBarHeight || 0);
  const capsule = Math.max(0, capsuleBottom || 0);
  const safeTop = Math.max(capsule + 8, status + 12, 16);
  if (!windowHeight)
    return {
      top: safeTop,
      bottom: 12,
      maxHeight: 380,
      overlapsCapsule: false,
    };
  const reservedKeyboard = Math.min(344, Math.round(windowHeight * 0.44));
  // On very short phones (e.g. 568px), reclaim the top header band and let Close avoid the capsule.
  const tight = windowHeight - safeTop - reservedKeyboard < 280;
  const top = tight ? Math.max(status + 6, 12) : safeTop;
  const ceiling = Math.max(0, windowHeight - top - 12);
  const maxHeight = Math.min(
    ceiling,
    Math.max(280, Math.min(440, windowHeight - top - reservedKeyboard)),
  );
  const restingBottom = Math.min(
    reservedKeyboard,
    Math.max(12, windowHeight - top - maxHeight),
  );
  const shrink =
    currentHeight > 0 ? Math.max(0, windowHeight - currentHeight) : 0;
  const bottom = Math.max(0, restingBottom - shrink);
  return {
    top,
    bottom,
    maxHeight,
    overlapsCapsule: capsule > 0 && top < capsule,
  };
}
