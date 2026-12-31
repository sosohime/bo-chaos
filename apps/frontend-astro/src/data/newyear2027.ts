import { sitePath } from '../lib/site-paths';

export type VideoCutId = 'four-corners' | 'lyrics';
export type VideoQualityId = '720p' | '1080p';

export interface VideoCut {
  id: VideoCutId;
  label: string;
  shortLabel: string;
  badge: string;
  summary: string;
  poster: string;
  posterSmall: string;
  sources: Record<VideoQualityId, string>;
  sizes: Record<VideoQualityId, string>;
}

export interface VideoChapter {
  time: number;
  label: string;
  tag: string;
}

export interface LyricCue {
  id: number;
  start: number;
  end: number;
  text: string;
  section?: string;
}

export interface CastSticker {
  id: string;
  corner: string;
  name: string;
  role: string;
  caption: string;
  gif: string;
}

export const NEWYEAR_2027_UPDATED = '2026-12-31';
export const NEWYEAR_2027_MEDIA_BASE = '/static/2027';
export const NEWYEAR_2027_DURATION_SECONDS = 180;
export const NEWYEAR_2027_AUDIO_URL = `${NEWYEAR_2027_MEDIA_BASE}/mix.mp3`;

export const NEWYEAR_2027_BLESSING =
  '普大喜奔转五个群！祝博哥 2027 彻底无敌，少上逼班，吃好喝好发大财。跨年贺岁曲 MV 上了：https://yuanbo.online/retire/2027/';

export function getNewYearCuts(): VideoCut[] {
  return [
    {
      id: 'four-corners',
      label: '四人版',
      shortLabel: '四人版',
      badge: '默认',
      summary: '带四个角贴纸一起跳的完整版，歌词直接在画面里',
      poster: sitePath('/2027/four-corners.webp'),
      posterSmall: sitePath('/2027/four-corners-small.webp'),
      sources: {
        '720p': `${NEWYEAR_2027_MEDIA_BASE}/four-corners-720p.mp4`,
        '1080p': `${NEWYEAR_2027_MEDIA_BASE}/four-corners-1080p.mp4`,
      },
      sizes: {
        '720p': '33 MB · 省流',
        '1080p': '59 MB · 高清',
      },
    },
    {
      id: 'lyrics',
      label: '纯歌词版',
      shortLabel: '纯歌词',
      badge: '无贴纸',
      summary: '没有四个角贴纸的干净版，只看画面和字',
      poster: sitePath('/2027/cover.webp'),
      posterSmall: sitePath('/2027/cover-small.webp'),
      sources: {
        '720p': `${NEWYEAR_2027_MEDIA_BASE}/lyrics-720p.mp4`,
        '1080p': `${NEWYEAR_2027_MEDIA_BASE}/lyrics-1080p.mp4`,
      },
      sizes: {
        '720p': '33 MB · 省流',
        '1080p': '59 MB · 高清',
      },
    },
  ];
}

export const newYearChapters: VideoChapter[] = [
  { time: 16.5, label: '前奏', tag: '00:16' },
  { time: 25.2, label: '熬完 2026', tag: '00:25' },
  { time: 53.9, label: '彻底无敌', tag: '00:53' },
  { time: 100.7, label: '楼下养小龙虾', tag: '01:40' },
  { time: 121.6, label: '倒计时哗哗掉', tag: '02:01' },
  { time: 153.2, label: '下班新年快乐', tag: '02:33' },
];

export function getNewYearCast(): CastSticker[] {
  return [
    {
      id: 'camera-flash',
      corner: '左上角',
      name: '杭州思想团创始人（不拍私房）',
      role: '扛相机',
      caption: '举着相机疯狂按快门，先声明不拍私房。',
      gif: sitePath('/2027/04-camera-flash.gif'),
    },
    {
      id: 'boss-ballet',
      corner: '右上角',
      name: '一鸣总',
      role: '西装芭蕾',
      caption: '优雅，就是优雅。',
      gif: sitePath('/2027/03-boss-ballet.gif'),
    },
    {
      id: 'bo-flower',
      corner: '左下角',
      name: '博哥',
      role: '主角',
      caption: '祝博哥 2027 少上逼班，吃好喝好发大财。',
      gif: sitePath('/2027/02-bo-flower.gif'),
    },
    {
      id: 'pocket-kick',
      corner: '右下角',
      name: '杨毅是谁',
      role: '揣兜踢腿',
      caption: '手揣兜里踩着鼓点踢腿，顺手把歌转五个群。',
      gif: sitePath('/2027/01-pocket-kick.gif'),
    },
  ];
}

export const newYearLyrics: LyricCue[] = [
  {
    id: 1,
    start: 16.72,
    end: 18.95,
    text: '嘿！嘿！嘿！嘿！嘿！',
    section: '前奏',
  },
  { id: 2, start: 25.26, end: 25.66, text: '嘿！', section: '第一段' },
  { id: 3, start: 25.66, end: 27.84, text: '又是一个尼玛嗨的一天' },
  { id: 4, start: 27.84, end: 29.25, text: '卧槽尼玛' },
  { id: 5, start: 29.3, end: 30.93, text: '好几把困 真几把冷' },
  { id: 6, start: 30.93, end: 32.47, text: '这逼班还上吗？' },
  { id: 7, start: 32.48, end: 32.85, text: '嘿！' },
  { id: 8, start: 32.88, end: 34.48, text: '好在二零二六' },
  { id: 9, start: 34.48, end: 36.4, text: '总算要熬完啦' },
  { id: 10, start: 36.5, end: 37.99, text: '二零二七这就来' },
  { id: 11, start: 37.99, end: 39.57, text: '破事全都翻篇吧' },
  { id: 12, start: 39.62, end: 41.08, text: '那些逼逼赖赖' },
  { id: 13, start: 41.08, end: 43.34, text: '急头白脸 啥也没整明白' },
  { id: 14, start: 43.4, end: 45.18, text: '臭氧层子太几把费劲' },
  { id: 15, start: 45.18, end: 46.7, text: '全踢出新年门外' },
  { id: 16, start: 46.78, end: 48.58, text: '真垃圾好像前端做的' },
  { id: 17, start: 48.58, end: 50.28, text: '烂摊子留在旧年吧' },
  { id: 18, start: 50.34, end: 52.06, text: '跨年还得看咱博哥' },
  { id: 19, start: 52.06, end: 53.83, text: '一句话直接拿下' },
  { id: 20, start: 53.9, end: 56.12, text: '祝博哥 二零二七', section: '副歌' },
  { id: 21, start: 56.12, end: 57.47, text: '彻底无敌' },
  { id: 22, start: 57.53, end: 59.31, text: '嘎嘎猛 贼有水平' },
  { id: 23, start: 59.31, end: 61.37, text: '牛逼 嗷没法比' },
  { id: 24, start: 61.55, end: 63.33, text: '必须必须了' },
  { id: 25, start: 63.33, end: 64.59, text: '必须必须了！' },
  { id: 26, start: 64.66, end: 66.67, text: '轻量云的大灯塔' },
  { id: 27, start: 66.67, end: 68.13, text: '照亮这天际' },
  { id: 28, start: 68.2, end: 70.37, text: '祝博哥 二零二七' },
  { id: 29, start: 70.37, end: 71.74, text: '少上逼班' },
  { id: 30, start: 71.8, end: 73.81, text: '吃好喝好发大财' },
  { id: 31, start: 73.81, end: 75.3, text: '日子真舒坦' },
  { id: 32, start: 75.37, end: 77.06, text: '打工进度冲九十' },
  { id: 33, start: 77.06, end: 78.88, text: '跨进最后一年' },
  { id: 34, start: 78.96, end: 80.7, text: '普大喜奔转五个群' },
  { id: 35, start: 80.7, end: 83.28, text: '跨年大伙乐翻天' },
  { id: 36, start: 96.79, end: 97.51, text: '嘿！', section: '第二段' },
  { id: 37, start: 98.58, end: 99.29, text: '嘿！' },
  { id: 38, start: 100.35, end: 100.73, text: '嘿！' },
  { id: 39, start: 100.74, end: 102.12, text: '回望二零二六' },
  { id: 40, start: 102.12, end: 103.85, text: '博哥真是嗷嗷猛' },
  { id: 41, start: 103.88, end: 105.67, text: '楼下摆摊养小龙虾' },
  { id: 42, start: 105.67, end: 107.43, text: '全城排队都在捧' },
  { id: 43, start: 107.46, end: 109.22, text: '大伙改码改麻了' },
  { id: 44, start: 109.22, end: 110.93, text: '瞅眼电脑右下角' },
  { id: 45, start: 111.03, end: 112.79, text: '离博哥退休又近一秒' },
  { id: 46, start: 112.79, end: 114.79, text: '跨年看着就想笑' },
  { id: 47, start: 114.99, end: 116.65, text: '零点跨年钟声' },
  { id: 48, start: 116.65, end: 118.04, text: '马上就要敲响' },
  { id: 49, start: 118.08, end: 119.86, text: '敬咱精神股东一杯' },
  { id: 50, start: 119.86, end: 121.64, text: '二零二七更敞亮' },
  {
    id: 51,
    start: 121.69,
    end: 123.92,
    text: '祝博哥 二零二七',
    section: '副歌',
  },
  { id: 52, start: 123.92, end: 125.23, text: '彻底无敌' },
  { id: 53, start: 125.31, end: 127.07, text: '嘎嘎猛 贼有水平' },
  { id: 54, start: 127.07, end: 129.13, text: '牛逼 嗷没法比' },
  { id: 55, start: 129.35, end: 131.19, text: '必须必须了' },
  { id: 56, start: 131.19, end: 132.4, text: '必须必须了！' },
  { id: 57, start: 132.49, end: 134.32, text: '轻量云的大灯塔' },
  { id: 58, start: 134.32, end: 136.43, text: '照亮这天际' },
  { id: 59, start: 136.53, end: 137.85, text: '退休倒计时' },
  { id: 60, start: 137.85, end: 139.55, text: '正哗哗往下掉' },
  { id: 61, start: 139.65, end: 141.41, text: '海边蓝色大躺椅' },
  { id: 62, start: 141.41, end: 143.11, text: '早就给您留好' },
  { id: 63, start: 143.22, end: 145.15, text: '普大喜奔转五个群' },
  { id: 64, start: 145.15, end: 146.75, text: '新年鞭炮闹' },
  { id: 65, start: 146.81, end: 148.83, text: '祝博哥 二零二七' },
  { id: 66, start: 148.83, end: 152.79, text: '越活越逍遥' },
  {
    id: 67,
    start: 153.29,
    end: 155.45,
    text: '二零二六翻篇了',
    section: '尾声',
  },
  { id: 68, start: 155.72, end: 157.49, text: '人这辈子，对吧' },
  { id: 69, start: 157.49, end: 159.08, text: '都是说法' },
  { id: 70, start: 159.74, end: 161.37, text: '曹尼玛下班' },
  { id: 71, start: 161.65, end: 164.91, text: '新年快乐！' },
  { id: 72, start: 165.91, end: 171.64, text: '必须必须啦！' },
];

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function findActiveLyricIndex(
  timeSeconds: number,
  cues: LyricCue[] = newYearLyrics,
): number {
  if (!Number.isFinite(timeSeconds) || timeSeconds < 0) return -1;
  for (let i = 0; i < cues.length; i += 1) {
    if (timeSeconds >= cues[i].start && timeSeconds <= cues[i].end) {
      return i;
    }
  }
  return -1;
}
