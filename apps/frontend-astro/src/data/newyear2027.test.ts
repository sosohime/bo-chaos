import { describe, expect, it } from 'vitest';
import {
  NEWYEAR_2027_AUDIO_URL,
  NEWYEAR_2027_MEDIA_BASE,
  findActiveLyricIndex,
  formatMediaTime,
  getNewYearCast,
  getNewYearCuts,
  newYearChapters,
  newYearLyrics,
} from './newyear2027';

describe('2027 New Year media data', () => {
  it('exposes both video cuts with 720p and 1080p streams under /static/2027', () => {
    const cuts = getNewYearCuts();
    expect(cuts.map((c) => c.id)).toEqual(['four-corners', 'lyrics']);
    for (const cut of cuts) {
      expect(cut.sources['720p']).toMatch(
        new RegExp(`^${NEWYEAR_2027_MEDIA_BASE}/.+720p\\.mp4$`),
      );
      expect(cut.sources['1080p']).toMatch(
        new RegExp(`^${NEWYEAR_2027_MEDIA_BASE}/.+1080p\\.mp4$`),
      );
      expect(cut.poster).toContain('/2027/');
    }
    expect(NEWYEAR_2027_AUDIO_URL).toBe('/static/2027/mix.mp3');
  });

  it('keeps all 72 SRT cues monotonically ordered and resolves active cue accurately', () => {
    expect(newYearLyrics).toHaveLength(72);
    for (let i = 0; i < newYearLyrics.length; i += 1) {
      const cue = newYearLyrics[i];
      expect(cue.end).toBeGreaterThan(cue.start);
      if (i > 0) {
        expect(cue.start).toBeGreaterThanOrEqual(newYearLyrics[i - 1].start);
      }
    }
    expect(findActiveLyricIndex(0)).toBe(-1);
    expect(findActiveLyricIndex(17.5)).toBe(0);
    expect(findActiveLyricIndex(54.5)).toBe(19);
    expect(findActiveLyricIndex(168)).toBe(71);
  });

  it('formats media timestamps cleanly and ships 4 corner stickers plus chapters', () => {
    expect(formatMediaTime(-3)).toBe('00:00');
    expect(formatMediaTime(0)).toBe('00:00');
    expect(formatMediaTime(65.9)).toBe('01:05');
    expect(formatMediaTime(171.6)).toBe('02:51');
    expect(getNewYearCast().map((m) => m.name)).toEqual([
      '杭州思想团创始人（不拍私房）',
      '一鸣总',
      '博哥',
      '杨毅是谁',
    ]);
    expect(newYearChapters.length).toBeGreaterThanOrEqual(5);
  });
});
