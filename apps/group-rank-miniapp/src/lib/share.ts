import { prepareShareArt, type ShareArt } from "./share-art";
import { formatScore } from "./format-score";
import type { GroupRankBoardDetail, GroupRankDraftDto, GroupRankTemplate } from "@mono/types";

// Incoming query values are suggestions only; the public template list is authoritative.
export function findSharedTemplate(
  templates: GroupRankTemplate[],
  candidate: string,
) {
  return templates.find((template) => template.id === candidate);
}

const HOME_PATH = "/pages/index/index";
export const SHARE_COVER_IMAGE = "/assets/share-cover.jpg";

const SHARE_TITLES = {
  home: "每群一小本 · 从群聊打开",
  rules: "打开卡片，在群里建榜单",
  board: "打开群里的榜单",
};

function rulePath(key: "draft" | "template", id: string) {
  return `${HOME_PATH}?${key}=${encodeURIComponent(id)}`;
}

function shareCard(kind: keyof typeof SHARE_TITLES, path: string) {
  return { title: SHARE_TITLES[kind], path, imageUrl: SHARE_COVER_IMAGE };
}

export function notebookShareCard() {
  return shareCard("home", HOME_PATH);
}

export function rulesShareCard(key: "draft" | "template", id: string) {
  return shareCard("rules", rulePath(key, id));
}

export const RANK_SHARE_KIND = "own-rank";
export const SCORE_SHARE_KIND = "own-score";
export const GROUP_SHARE_KIND = "group";
export const COPY_SHARE_KIND = "copy";
type ShareKind = typeof RANK_SHARE_KIND | typeof SCORE_SHARE_KIND | typeof GROUP_SHARE_KIND | typeof COPY_SHARE_KIND;

function ownShareRow(board?: GroupRankBoardDetail | null) {
  return board?.ranking.find((row) => row.userId === board.myUserId && !row.pendingClaim && Number.isSafeInteger(row.rank) && row.rank > 0);
}

export function ownRankShareTitle(board?: GroupRankBoardDetail | null) {
  const row = ownShareRow(board);
  if (row && board) return `我排第 ${row.rank} 名｜${board.template.name}`;
}

export function shareSelection(event?: { from?: string; target?: object }, menuScore = false): ShareKind | undefined {
  if (event?.from === "menu" && menuScore) return SCORE_SHARE_KIND;
  if (event?.from !== "button") return;
  const kind = (event.target as { dataset?: { shareKind?: string } } | undefined)?.dataset?.shareKind;
  if (kind === RANK_SHARE_KIND || kind === SCORE_SHARE_KIND || kind === GROUP_SHARE_KIND || kind === COPY_SHARE_KIND) return kind;
}

function sharedResult(board: GroupRankBoardDetail, selection?: ShareKind) {
  return selection === RANK_SHARE_KIND || selection === SCORE_SHARE_KIND ? ownShareRow(board) : undefined;
}

// The score and rank are a snapshot on the card, never in the entry URL.
export function boardShareCard(board?: GroupRankBoardDetail | null, selection?: ShareKind) {
  if (!board) return notebookShareCard();
  const row = sharedResult(board, selection);
  const base = board.draftId ? rulePath("draft", board.draftId) : rulePath("template", board.template.id);
  const locator = `board=${encodeURIComponent(board.id)}`;
  const path = row || selection === GROUP_SHARE_KIND
    ? `${HOME_PATH}?${locator}${row ? "&result=1" : ""}`
    : `${base}&${locator}`;
  const card = shareCard("board", path);
  const name = board.template.name?.trim();
  const label = selection === COPY_SHARE_KIND ? "在群里开同款" : "本群榜单";
  return { ...card, title: row ? `我排第 ${row.rank} 名｜${name}` : name ? `${name}｜${label}` : card.title };
}

type ShareCard = ReturnType<typeof shareCard>;
type ShareCardWithArt = ShareCard & { promise?: Promise<ShareCard> };

function withShareArt(fallback: ShareCard, art: ShareArt): ShareCardWithArt {
  try {
    const image = prepareShareArt(art);
    const withImage = (imageUrl: string) => ({ ...fallback, imageUrl });
    return typeof image === "string"
      ? withImage(image)
      : { ...fallback, promise: image.then(withImage, () => fallback) };
  } catch {
    return fallback;
  }
}

export function draftShareWithArt(draft: GroupRankDraftDto): ShareCardWithArt {
  const card = rulesShareCard("draft", draft.id);
  const name = draft.template.name?.trim();
  return name ? withShareArt({ ...card, title: `${name}｜在群里建榜` }, { title: name, heading: "在群里建榜" }) : card;
}

export function boardShareWithArt(board?: GroupRankBoardDetail | null, selection?: ShareKind) {
  const card = boardShareCard(board, selection);
  const name = board?.template.name?.trim();
  if (!name || !board) return card;
  const row = sharedResult(board, selection);
  const score = selection === SCORE_SHARE_KIND && row ? [formatScore(row.score), board.template.unit].filter(Boolean).join(" ") : undefined;
  const fallback = {
    ...card,
    title: score ? `${card.title} · ${score}` : card.title,
    imageUrl: row ? "/assets/arena/pixel-card-v4.jpg" : "/assets/arena/crystal-card-v3.jpg",
  };
  return withShareArt(fallback, {
    title: name, rank: row?.rank, score,
    heading: selection === COPY_SHARE_KIND ? "开同款榜单" : undefined,
  });
}
