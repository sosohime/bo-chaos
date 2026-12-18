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

/** Static top-safe modal bounds kept above iOS/Android keyboards with zero keyboard reflow. */
export function topSheetLayout(
  windowHeight: number,
  statusBarHeight: number,
  capsuleBottom: number,
) {
  const status = Math.max(0, statusBarHeight || 0);
  const capsule = Math.max(0, capsuleBottom || 0);
  const safeTop = Math.max(capsule + 8, status + 12, 16);
  if (!windowHeight)
    return { top: safeTop, maxHeight: 380, overlapsCapsule: false };
  const reservedKeyboard = Math.min(360, Math.round(windowHeight * 0.44));
  // On very short phones (e.g. 568px), reclaim the top header band and let Close avoid the capsule.
  const tight = windowHeight - safeTop - reservedKeyboard < 280;
  const top = tight ? Math.max(status + 6, 12) : safeTop;
  const maxHeight = Math.max(
    280,
    Math.min(440, windowHeight - top - reservedKeyboard),
  );
  return { top, maxHeight, overlapsCapsule: capsule > 0 && top < capsule };
}
