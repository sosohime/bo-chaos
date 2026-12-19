// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { groupHomeTarget, previewCardEntry, previewEntryKind, previewNavigationQuery } from "./entry";

it("keeps ordinary launch context through create and back rather than inferring group from the destination page", () => {
  const create = previewNavigationQuery(new URLSearchParams("screen=lobby"), "/pages/create/index");
  expect(create.get("screen")).toBe("create");
  expect(previewEntryKind(create)).toBe("lobby");
  const back = previewNavigationQuery(create, "/pages/index/index");
  expect(back.get("screen")).toBe("lobby");
  expect(previewEntryKind(back)).toBe("lobby");
});

it("retains group context and only the new route identifiers across the group journey", () => {
  const create = previewNavigationQuery(new URLSearchParams("screen=group&id=stale&draft=old&case=championship"), "/pages/create/index?template=run");
  expect(create.get("entry")).toBe("group");
  expect(create.get("id")).toBeNull();
  expect(create.get("draft")).toBeNull();
  expect(create.get("template")).toBe("run");
  const board = previewNavigationQuery(create, "/pages/board/index?id=new");
  expect(board.get("screen")).toBe("board");
  expect(board.get("id")).toBe("new");
  expect(board.get("template")).toBeNull();
  expect(board.get("case")).toBe("championship");
  expect(previewNavigationQuery(board, "/pages/index/index").get("screen")).toBe("group");
  const recommended = previewNavigationQuery(create, "/pages/create/index?kind=recommendation");
  expect(recommended.get("kind")).toBe("recommendation");
  expect(previewNavigationQuery(recommended, "/pages/index/index").has("kind")).toBe(false);
});

it.each(["official", "custom"])("opens the new empty %s copy across preview navigations and repeated cards", async kind => {
  sessionStorage.clear();
  vi.resetModules();
  const { groupApi } = await import("./api");
  const create = () => kind === "custom"
    ? groupApi.createDraftBoard("rules", "once", "other-group")
    : groupApi.createBoard("running-distance", "once", "other-group");
  const local = await create();
  expect((await create()).id).toBe(local.id);
  vi.resetModules();
  const next = (await import("./api")).groupApi;
  const { boards } = await next.currentGroup();
  expect(boards.filter(board => board.sourceBoardId === "other-group")).toHaveLength(1);
  const query = new URLSearchParams("screen=group&card=other-group");
  query.set(kind === "custom" ? "cardDraft" : "cardTemplate", kind === "custom" ? "rules" : "running-distance");
  expect(groupHomeTarget(boards, previewCardEntry(query))).toBe(local.id);
  const board = await next.board(local.id);
  expect(board.template.name).toBe(kind === "custom" ? "周末游戏挑战" : "跑步里程");
  expect(board.ranking).toEqual([]);
  expect(board.myEntries).toEqual([]);
});
