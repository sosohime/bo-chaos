import { expect, it } from "vitest";
import { sheetViewportHeight, topSheetLayout } from "./sheet-viewport";

it.each([
  [844, 844, 0, 844],
  [844, 844, 320, 524], // overlay keyboard
  [844, 524, 320, 524], // window already resized
  [844, 600, 320, 524], // resize event in flight
  [568, 568, 360, 208], // short phone, tall keyboard
  [844, 844, -20, 844],
])(
  "fits keyboard occlusion once (%i/%i/%i)",
  (rest, current, keyboard, expected) => {
    expect(sheetViewportHeight(rest, current, keyboard)).toBe(expected);
  },
);

it("places top input sheets safely above the keyboard while preserving usable body height on short phones", () => {
  const pro = topSheetLayout(852, 59, 87);
  expect(pro.top).toBe(95);
  expect(pro.overlapsCapsule).toBe(false);
  expect(pro.top + pro.maxHeight).toBeLessThanOrEqual(852 - 360);

  const se = topSheetLayout(667, 20, 56);
  expect(se.top).toBe(64);
  expect(se.overlapsCapsule).toBe(false);
  expect(se.maxHeight).toBeGreaterThanOrEqual(300);
  expect(se.top + se.maxHeight).toBeLessThanOrEqual(667 - 290);

  const shortPhone = topSheetLayout(568, 20, 52);
  expect(shortPhone.top).toBe(26);
  expect(shortPhone.overlapsCapsule).toBe(true);
  expect(shortPhone.maxHeight).toBeGreaterThanOrEqual(280);
});
