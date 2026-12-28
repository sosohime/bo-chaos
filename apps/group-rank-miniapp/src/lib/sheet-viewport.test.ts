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

it("anchors input sheets above the keyboard without overflowing short or resized windows", () => {
  const pro = topSheetLayout(852, 59, 87);
  expect(pro.top).toBe(95);
  expect(pro.bottom).toBe(344);
  expect(pro.maxHeight).toBe(413);
  expect(pro.overlapsCapsule).toBe(false);
  expect(pro.top + pro.maxHeight + pro.bottom).toBeLessThanOrEqual(852);

  // Android window resize subtracts the already-applied keyboard shrink from bottom offset.
  const androidResized = topSheetLayout(852, 59, 87, 516);
  expect(androidResized.maxHeight).toBe(pro.maxHeight);
  expect(androidResized.bottom).toBe(8);
  expect(516 - androidResized.bottom).toBe(852 - pro.bottom);

  const se = topSheetLayout(667, 20, 56);
  expect(se.top).toBe(64);
  expect(se.bottom).toBe(293);
  expect(se.overlapsCapsule).toBe(false);
  expect(se.maxHeight).toBeGreaterThanOrEqual(300);
  expect(se.top + se.maxHeight + se.bottom).toBeLessThanOrEqual(667);

  const shortPhone = topSheetLayout(568, 20, 52);
  expect(shortPhone.top).toBe(26);
  expect(shortPhone.bottom).toBe(250);
  expect(shortPhone.overlapsCapsule).toBe(true);
  expect(shortPhone.maxHeight).toBeGreaterThanOrEqual(280);
  expect(
    shortPhone.top + shortPhone.maxHeight + shortPhone.bottom,
  ).toBeLessThanOrEqual(568);

  // Split-screen and ultra-short windows clamp bottom/maxHeight so the header never clips off-top.
  const split = topSheetLayout(480, 20, 52);
  expect(split.top).toBe(26);
  expect(split.maxHeight).toBe(280);
  expect(split.bottom).toBe(174);
  expect(split.top + split.maxHeight + split.bottom).toBeLessThanOrEqual(480);

  const tiny = topSheetLayout(260, 0, 0);
  expect(tiny.top).toBe(12);
  expect(tiny.bottom).toBe(12);
  expect(tiny.maxHeight).toBe(236);
  expect(tiny.top + tiny.maxHeight + tiny.bottom).toBeLessThanOrEqual(260);
});
