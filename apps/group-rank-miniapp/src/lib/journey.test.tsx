// @vitest-environment jsdom
import { createElement, act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GroupRankBoardDto } from "@mono/types";
import type { EntryOptions } from "./entry";

const wx = vi.hoisted(() => ({
  showHooks: new Set<(options?: EntryOptions) => void>(),
  hideHooks: new Set<() => void>(),
  scrollHooks: new Set<(event: { scrollTop: number }) => void>(),
  show(options?: EntryOptions) { this.showHooks.forEach(fn => fn(options)); },
  hide() { this.hideHooks.forEach(fn => fn()); },
  scroll(scrollTop: number) { this.scrollHooks.forEach(fn => fn({ scrollTop })); },
  share: (_event?: { from: string; target?: object }) => ({} as { path: string; title: string }),
  getEnterOptionsSync: vi.fn(),
  login: vi.fn(),
  getGroupEnterInfo: vi.fn(),
  request: vi.fn(),
  navigateTo: vi.fn(),
  nextTick: (callback: () => void) => callback(),
  pageScrollTo: vi.fn(),
  reLaunch: vi.fn(),
  setNavigationBarTitle: vi.fn(),
  showModal: vi.fn(),
  showToast: vi.fn(),
  getWindowInfo: vi.fn(),
  getMenuButtonBoundingClientRect: vi.fn(),
  exitMiniProgram: vi.fn(),
  storage: new Map<string, unknown>(),
  getStorageSync(key: string) { return this.storage.get(key); },
  setStorageSync(key: string, value: unknown) { this.storage.set(key, value); },
  removeStorageSync(key: string) { this.storage.delete(key); },
}));
vi.mock("@tarojs/taro", async () => {
  const { useEffect, useRef } = await import("react");
  // A page and its mounted reader can both subscribe to the same lifecycle.
  function hook<T extends unknown[]>(handlers: Set<(...args: T) => void>) {
    return function useHook(callback: (...args: T) => void) {
      const latest = useRef(callback);
      latest.current = callback;
      useEffect(() => {
        const listener = (...args: T) => latest.current(...args);
        handlers.add(listener);
        return () => { handlers.delete(listener); };
      }, []);
    };
  }
  return {
    default: wx,
    usePageScroll: hook(wx.scrollHooks),
    useDidShow: hook(wx.showHooks),
    useDidHide: hook(wx.hideHooks),
    useShareAppMessage: (callback: typeof wx.share) => { wx.share = callback; },
    useRouter: () => ({ params: { id: "A" } }),
  };
});
vi.mock("@tarojs/components", () => ({
  View: ({ catchMove, ...props }: any) => createElement("div", { ...props, "data-catch-move": catchMove ? "true" : undefined }),
  PageMeta: ({ pageStyle }: any) => createElement("meta", { "data-page-style": pageStyle }),
  PageContainer: ({ show, onAfterLeave }: any) => show
    ? createElement("button", { "aria-label": "系统返回", onClick: onAfterLeave }) : null,
  ScrollView: ({ children }: any) => createElement("div", null, children),
  RootPortal: ({ children }: any) => createElement("div", { "data-root-portal": true }, children),
  Text: "span",
  Slot: () => null,
  Image: "img",
  OpenData: ({ defaultText, type, openGid }: Record<string, string>) =>
    createElement(
      "span",
      { "data-open-type": type, "data-open-gid": openGid },
      defaultText,
    ),
  Button: ({
    openType,
    loading: _loading,
    hoverClass,
    hoverStartTime: _hoverStartTime,
    hoverStayTime: _hoverStayTime,
    ariaLabel,
    ...props
  }: Record<string, unknown>) => createElement("button", { ...props, "aria-label": ariaLabel, "data-hover-class": hoverClass, "data-open-type": openType }),
  Input: ({ value, onInput, disabled }: any) => createElement("input", {
    value, disabled, onChange: () => {},
    onInput: (event: { currentTarget: HTMLInputElement }) => onInput({ detail: { value: event.currentTarget.value } }),
  }),
}));
vi.mock("../components/notebook-corner", async () => {
  const { useEffect, useRef } = await import("react");
  return {
    default({ turnPulse = 0, onTurn, children }: import("../components/notebook-corner").NotebookCornerProps) {
      const last = useRef(0);
      useEffect(() => {
        if (turnPulse && turnPulse !== last.current) onTurn(turnPulse < 0 ? -1 : 1);
        last.current = turnPulse;
      }, [turnPulse, onTurn]);
      return children;
    },
  };
});
import Home from "../pages/index/index";
import App from "../app";
import Board from "../pages/board/index";
import { resetEntryNavigation, resolveEntry } from "./entry";
import { invalidateGroupSession } from "./api";
import { saveUpdateReturn, setUpdateReturnBoard } from "./update-return";

const template = {
  id: "running-distance",
  name: "跑步里程",
  unit: "km",
  description: "本月累计",
  period: "month",
  aggregate: "sum",
};
const board = (id: string, status: "open" | "closed" = "open") =>
  ({ id, status, template }) as GroupRankBoardDto;
let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let boards: GroupRankBoardDto[];
let spaceId: string;
beforeEach(() => {
  vi.clearAllMocks();
  wx.getWindowInfo.mockReset();
  wx.getMenuButtonBoundingClientRect.mockReset();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("GROUP_RANK_API_BASE_URL", "https://example.test/group-rank");
  resetEntryNavigation();
  invalidateGroupSession();
  wx.getEnterOptionsSync.mockReturnValue({ scene: 1001 });
  wx.login.mockResolvedValue({ code: "test" });
  wx.getGroupEnterInfo.mockResolvedValue({ encryptedData: "test", iv: "test" });
  wx.navigateTo.mockResolvedValue({});
  wx.showModal.mockResolvedValue({ confirm: true });
  wx.exitMiniProgram.mockResolvedValue({});
  wx.storage.clear();
  setUpdateReturnBoard();
  boards = [];
  spaceId = "B";
  wx.request.mockImplementation(({ url }) => {
    const selected = boards.find(({ id }) => url.endsWith(`/boards/${id}`));
    return Promise.resolve({
      statusCode: 200,
      data: {
        data: url.endsWith("/templates")
          ? [template]
          : url.endsWith("/session")
            ? {
                accessToken: "test",
                expiresIn: 900,
                displayOpenGid: "verified-test-group",
              }
            : selected ? { ...selected, ranking: [], myEntries: [], myUserId: "me" } : { id: spaceId, myUserId: "me", memberCount: 2, boards },
      },
    });
  });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  invalidateGroupSession();
  vi.unstubAllGlobals();
});
async function render(element: ReturnType<typeof createElement>) {
  await act(async () => root.render(element as unknown as Parameters<typeof root.render>[0]));
}
async function mount(component = Home) {
  await render(createElement(component));
  await act(async () => wx.show());
}
async function launch() {
  // Register App before the page, matching WeChat's foreground event order.
  await render(createElement(App));
  await render(createElement(App, {}, createElement(Home)));
  await act(async () => wx.show());
}
async function clickButton(text: string) {
  const button = [...container.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(text) || item.getAttribute("aria-label") === text,
  );
  expect(button).toBeDefined();
  await act(async () => button!.click());
}

describe("rendered entry journey with mocked WeChat/server", () => {
  it("consumes system back at the share panel and inline board before leaving the directory", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("B")];
    const request = wx.request.getMockImplementation()!;
    wx.request.mockImplementation(async (options) => {
      const response = await request(options);
      if (options.url.endsWith("/boards/B"))
        response.data.data.ranking = [{ userId: "me", displayName: "小博", score: "26", rank: 1 }];
      return response;
    });
    await mount();
    await clickButton("跑步里程");
    await clickButton("晒战绩");
    expect(container.querySelector(".share-panel")).not.toBeNull();
    await clickButton("系统返回");
    expect(container.querySelector(".share-panel")).toBeNull();
    expect(container.querySelector(".notebook-leaf")).not.toBeNull();
    await clickButton("系统返回");
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(container.querySelector('[aria-label="系统返回"]')).toBeNull();
    expect(wx.exitMiniProgram).not.toHaveBeenCalled();
    expect(wx.reLaunch).not.toHaveBeenCalled();
  });

  it("shares the current page directly to this group or as a separate copy", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1008, query: { board: "A" } });
    boards = [board("A"), board("B")];
    await mount();
    await clickButton("下一页");
    const share = (kind: string) => {
      const target = container.querySelector<HTMLButtonElement>(`[data-open-type="share"][data-share-kind="${kind}"]`);
      expect(target).toBeTruthy();
      return wx.share({ from: "button", target: target! });
    };
    expect(share("group").path).toBe("/pages/index/index?board=B");
    expect(container.querySelector(".share-panel")).toBeNull();
    expect(container.querySelector(".rank-shortcuts")?.textContent).toContain("跨群开同款");
    expect(container.querySelector(".rank-shortcuts")?.textContent).not.toContain("晒战绩");
    expect(share("copy").path).toBe("/pages/index/index?template=running-distance&board=B");
  });

  it("restores the last turned board and scroll after a share return, using a new proof and fresh order", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, shareTicket: "entry", query: { board: "A" } });
    boards = [board("A"), board("B")];
    await launch();
    await clickButton("下一页");
    wx.scroll(276);
    wx.share({ from: "menu" });
    await act(async () => wx.hide());
    boards.reverse();
    wx.request.mockClear();
    await act(async () => wx.show());
    expect(wx.getGroupEnterInfo).toHaveBeenCalledTimes(2);
    expect(wx.share().path).toContain("board=B");
    expect(container.querySelector(".notebook-page-number")?.textContent).toBe("01 / 02");
    expect(wx.pageScrollTo).toHaveBeenLastCalledWith({ scrollTop: 276, duration: 0 });
    expect(wx.request.mock.calls.some(([o]) => o.url.endsWith("/boards/A"))).toBe(false);
    expect(wx.reLaunch).not.toHaveBeenCalled();
  });

  it("does not replay a consumed card after returning to the directory and switching apps", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A" } });
    boards = [board("A"), board("B")];
    await launch();
    await clickButton("返回目录");
    wx.scroll(124);
    await act(async () => wx.hide());
    await act(async () => wx.show());
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(wx.pageScrollTo).toHaveBeenLastCalledWith({ scrollTop: 124, duration: 0 });
  });

  it("resumes an unsent score only on the verified board without storing it or submitting it", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("A"), board("B")];
    await launch();
    await clickButton("跑步里程");
    await clickButton("下一页");
    wx.scroll(142);
    await clickButton("记第一笔");
    const input = container.querySelector<HTMLInputElement>(".score-sheet input")!;
    await act(async () => {
      input.value = "37.2";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    wx.scroll(0);
    await act(async () => wx.hide());
    expect(container.querySelector(".score-sheet")).toBeNull();
    expect(wx.storage.size).toBe(0);
    boards.reverse();
    await act(async () => wx.show());
    expect(container.querySelector<HTMLInputElement>(".score-sheet input")?.value).toBe("37.2");
    expect(container.querySelector<HTMLElement>(".page-frame-locked")?.style.top).toBe("-142px");
    expect(wx.share().path).toContain("board=B");
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/entries"))).toBe(false);
    await act(async () => wx.hide());
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A" } });
    await act(async () => wx.show());
    expect(container.querySelector(".score-sheet")).toBeNull();
    await clickButton("记第一笔");
    expect(container.querySelector<HTMLInputElement>(".score-sheet input")?.value).toBe("");
  });

  it("does not reopen the created copy after going back from a backgrounded standalone reader", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", template: template.id } });
    const request = wx.request.getMockImplementation()!;
    wx.request.mockImplementation((o) => {
      if (o.url.endsWith("/boards") && o.method === "POST") {
        boards = [{ ...board("B"), sourceBoardId: "A" }];
        return Promise.resolve({ statusCode: 200, data: { data: boards[0] } });
      }
      return request(o);
    });
    await launch();
    await clickButton("在本群创建");
    expect(wx.navigateTo).toHaveBeenCalledWith({ url: "/pages/board/index?id=B" });
    await act(async () => wx.hide());
    await act(async () => wx.show());
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(container.querySelector(".notebook-leaf, .shared-rules")).toBeNull();
  });

  it("gives a new card priority over a previous position and never reuses a prior group in the lobby", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("A"), board("B")];
    await launch();
    await clickButton("跑步里程");
    wx.scroll(192);
    await act(async () => wx.hide());
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1008, query: { board: "B" } });
    await act(async () => wx.show());
    expect(wx.share().path).toContain("board=B");
    expect(wx.pageScrollTo).toHaveBeenLastCalledWith({ scrollTop: 0, duration: 0 });
    await act(async () => wx.hide());
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1001 });
    wx.request.mockClear();
    await act(async () => wx.show());
    expect(container.textContent).toContain("每群一小本");
    expect(wx.share().path).toBe("/pages/index/index");
    expect(wx.request.mock.calls.every(([o]) => o.url.endsWith("/templates"))).toBe(true);
  });

  it("does not restore a board or offset across different verified groups with identical tool options", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("A")];
    await launch();
    await clickButton("跑步里程");
    wx.scroll(192);
    await act(async () => wx.hide());
    spaceId = "other";
    boards = [board("C")];
    wx.request.mockClear();
    await act(async () => wx.show());
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/A"))).toBe(false);
    expect(wx.pageScrollTo).not.toHaveBeenCalledWith({ scrollTop: 192, duration: 0 });
  });
  it("honors a new foreground event when the synchronous API still points to the previous card", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A" } });
    boards = [board("A"), board("B")];
    await launch();
    await act(async () => wx.hide());
    await act(async () => wx.show({ scene: 1044, query: { board: "B" } }));
    expect(wx.share().path).toContain("board=B");
    await act(async () => wx.hide());
    wx.request.mockClear();
    await act(async () => wx.show({ scene: 1044, chatType: 1, query: { board: "B" } }));
    expect(container.textContent).toContain("每群一小本");
    expect(wx.request.mock.calls.every(([o]) => o.url.endsWith("/templates"))).toBe(true);
  });

  it("keeps the return point while verification fails and while a board reload is interrupted", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("A")];
    await launch();
    wx.scroll(60);
    await clickButton("跑步里程");
    wx.scroll(210);
    await act(async () => wx.hide());
    wx.getGroupEnterInfo.mockRejectedValueOnce(new Error("offline"));
    await act(async () => wx.show());
    expect(container.textContent).not.toContain("跑步里程");
    expect(wx.share().path).toBe("/pages/index/index");
    const request = wx.request.getMockImplementation()!;
    let release!: () => void;
    wx.request.mockImplementation((o) => o.url.endsWith("/boards/A")
      ? new Promise(resolve => { release = () => resolve(request(o)); }) : request(o));
    await clickButton("重新识别本群");
    expect(container.querySelector(".page-skeleton-board")).not.toBeNull();
    await act(async () => wx.hide());
    wx.request.mockImplementation(request);
    await act(async () => wx.show());
    await act(async () => release());
    expect(wx.share().path).toContain("board=A");
    expect(wx.pageScrollTo).toHaveBeenLastCalledWith({ scrollTop: 210, duration: 0 });
    await clickButton("返回目录");
    expect(wx.pageScrollTo).toHaveBeenLastCalledWith({ scrollTop: 60, duration: 0 });
  });

  it("drops the page and its offset when the verified user changes under the same route", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("A")];
    await launch();
    await clickButton("跑步里程");
    wx.scroll(180);
    await act(async () => wx.hide());
    const request = wx.request.getMockImplementation()!;
    wx.request.mockImplementation(async (o) => {
      const result = await request(o);
      if (o.url.endsWith("/current-group")) result.data.data.myUserId = "other";
      return result;
    });
    await act(async () => wx.show());
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(wx.pageScrollTo).not.toHaveBeenCalledWith({ scrollTop: 180, duration: 0 });
  });
  it("offers a generic group card and a return path without reading group data", async () => {
    await mount();
    expect(container.textContent).toContain("博哥的小本儿");
    expect(container.textContent).toContain("每群一小本");
    expect(container.textContent).toContain("把卡片发到想用的群，再从群里点开。");
    expect(container.querySelector('button[data-open-type="share"]')?.textContent).toBe("发到微信群");
    expect(wx.share()).toEqual({
      title: "每群一小本 · 从群聊打开",
      path: "/pages/index/index",
      imageUrl: "/assets/share-cover.jpg",
    });
    expect(container.textContent).toContain("用个模板");
    expect(container.textContent).not.toContain("示例目录");
    expect(container.textContent).toContain("跑步里程");
    expect(wx.login).not.toHaveBeenCalled();
    await clickButton("已有榜单？");
    expect(wx.showModal).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "怎么回到榜单？",
        content: expect.stringMatching(/^在原来的群里，点聊天里的小本儿卡片/),
      }),
    );
    expect(wx.navigateTo).not.toHaveBeenCalled();
    await clickButton("先设计榜单");
    expect(wx.navigateTo).toHaveBeenLastCalledWith({ url: "/pages/create/index" });
    await clickButton("跑步里程");
    expect(wx.navigateTo).toHaveBeenLastCalledWith({ url: "/pages/create/index?template=running-distance" });
    expect(wx.login).not.toHaveBeenCalled();
  });
  it("opens this group's directory from the generic card without selecting or creating a board", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1008, chatType: 3 });
    boards = [board("B")];
    await mount();
    expect(container.textContent).not.toContain("每群一小本");
    expect(container.querySelectorAll(".group-board-list .directory-row")).toHaveLength(1);
    expect(container.querySelector(".notebook-page-number")).toBeNull();
    expect(wx.getGroupEnterInfo).toHaveBeenCalled();
    expect(wx.navigateTo).not.toHaveBeenCalled();
    expect(wx.request.mock.calls.some(([options]) => options.method === "POST" && options.url.endsWith("/boards"))).toBe(false);
  });
  it("opens the directory from group tools even when there is a sole running board", async () => {
    wx.getEnterOptionsSync.mockReturnValue({
      scene: 1158,
      query: { board: "stale", template: "stale" },
    });
    boards = [board("B"), board("history", "closed")];
    await mount();
    expect(wx.navigateTo).not.toHaveBeenCalled();
    expect(container.querySelectorAll(".group-board-list")).toHaveLength(1);
    expect(container.querySelectorAll(".directory-row")).toHaveLength(2);
    expect(container.textContent).not.toContain("已结束");
  });
  it("opens a tapped board on the directory route and returns with one quiet group refresh", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [{ ...board("B"), template: { ...board("B").template, name: "尿酸王" } }, board("C")];
    await mount();
    const groupRequests = () => wx.request.mock.calls.filter(([options]) => options.url.endsWith("/current-group")).length;
    expect(groupRequests()).toBe(1);
    await clickButton("尿酸王");
    expect(container.querySelector(".page-frame-title")?.textContent).toBe("尿酸王");
    expect(groupRequests()).toBe(1);
    const request = wx.request.getMockImplementation()!;
    let release: (() => void) | undefined;
    wx.request.mockImplementation((options) => options.url.endsWith("/current-group")
      ? new Promise(resolve => { release = () => resolve(request(options)); })
      : request(options));
    await clickButton("上一页，目录");
    expect(container.querySelectorAll(".group-board-list .directory-row")).toHaveLength(2);
    expect(container.querySelector(".group-board-list .directory-row-name")?.textContent).toBe("尿酸王");
    expect(container.textContent).not.toContain("正在加载榜单列表");
    expect(groupRequests()).toBe(2);
    boards = [boards[1], boards[0]];
    await act(async () => { release?.(); });
    const rows = [...container.querySelectorAll(".group-board-list .directory-row")];
    expect(rows.map(row => [row.querySelector(".directory-folio-number")?.textContent, row.querySelector(".directory-row-name")?.textContent]))
      .toEqual([["01", "跑步里程"], ["02", "尿酸王"]]);
    expect(groupRequests()).toBe(2);
    expect(wx.navigateTo).not.toHaveBeenCalled();
    expect(wx.reLaunch).not.toHaveBeenCalled();
  });
  it("opens a preloaded corner turn inside the directory route and returns without navigating", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("B")];
    const request = wx.request.getMockImplementation()!;
    wx.request.mockImplementation((options) => options.url.endsWith("/boards/B")
      ? Promise.resolve({ statusCode: 200, data: { data: {
        ...boards[0], ranking: [], myEntries: [], myUserId: "me",
      } } })
      : request(options));
    await mount();
    const page = container.querySelector(".home-content")!;
    function touch(type: string, x: number) {
      const event = new Event(type, { bubbles: true });
      const point = { clientX: x, clientY: 200 };
      Object.assign(event, { touches: type === "touchend" ? [] : [point], changedTouches: [point] });
      page.dispatchEvent(event);
    }
    await act(async () => {
      touch("touchstart", 240);
      touch("touchmove", 120);
      touch("touchend", 120);
    });
    expect(container.querySelector(".rank-empty")?.textContent).toBe("还没有成绩");
    expect(wx.navigateTo).not.toHaveBeenCalled();
    await clickButton("01 / 01");
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(wx.reLaunch).not.toHaveBeenCalled();
  });

  it("shows a list for several boards and expands new-play controls only on demand", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("first"), board("second")];
    await mount();
    expect(wx.navigateTo).not.toHaveBeenCalled();
    expect(container.querySelector(".play-list")).toBeNull();
    await clickButton("展开官方示例");
    expect(container.querySelector(".play-list")).not.toBeNull();
  });
  it("keeps loaded examples visible when returning from their creation route", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("first")];
    await mount();
    expect(container.querySelector(".examples-toggle")?.getAttribute("data-hover-class")).toBe("directory-link-pressed");
    await clickButton("展开官方示例");
    expect(container.querySelectorAll(".play-list .directory-row")).toHaveLength(1);
    await act(async () => container.querySelector<HTMLButtonElement>(".play-list .directory-row")!.click());
    expect(wx.navigateTo).toHaveBeenCalledWith({ url: "/pages/create/index?template=running-distance" });
    await act(async () => wx.hide());
    await act(async () => wx.show());
    expect(container.querySelectorAll(".play-list .directory-row")).toHaveLength(1);
    expect(container.querySelector(".page-skeleton")).toBeNull();
    expect(wx.request.mock.calls.filter(([options]) => options.url.endsWith("/templates"))).toHaveLength(1);
    await clickButton("收起官方示例");
    expect(container.querySelector(".play-list")).toBeNull();
  });
  it("finishes the initial public examples request across an in-place board return", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("first")];
    const request = wx.request.getMockImplementation()!;
    let release: (() => void) | undefined;
    wx.request.mockImplementation(options => options.url.endsWith("/templates")
      ? new Promise(resolve => { release = () => resolve(request(options)); })
      : request(options));
    await mount();
    await act(async () => container.querySelector<HTMLButtonElement>(".group-board-list .directory-row")!.click());
    await clickButton("上一页，目录");
    await clickButton("展开官方示例");
    expect(container.querySelector(".page-skeleton")).not.toBeNull();
    await act(async () => { release?.(); });
    expect(container.querySelector(".page-skeleton")).toBeNull();
    expect(container.querySelectorAll(".play-list .directory-row")).toHaveLength(1);
  });
  it("waits for verified data, guides the first board from a generic card, then shows a populated directory", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1008, chatType: 3 });
    const request = wx.request.getMockImplementation()!;
    let release!: () => void;
    wx.request.mockImplementation(options => options.url.endsWith("/current-group")
      ? new Promise(resolve => { release = () => resolve(request(options)); })
      : request(options));
    await mount();
    expect(container.querySelector(".page-skeleton")).not.toBeNull();
    expect(container.textContent).not.toContain("新建第一张榜");
    await act(async () => release());
    expect(container.textContent).toContain("本群的小本儿");
    expect(container.querySelector(".home-directory-heading")).toBeNull();
    expect(container.querySelector(".play-list")).not.toBeNull();
    expect(wx.navigateTo).not.toHaveBeenCalled();
    expect(wx.request.mock.calls.some(([options]) => options.method === "POST" && options.url.endsWith("/boards"))).toBe(false);
    await clickButton("新建第一张榜");
    expect(wx.navigateTo).toHaveBeenLastCalledWith({ url: "/pages/create/index" });
    await clickButton("跑步里程");
    expect(wx.navigateTo).toHaveBeenLastCalledWith({ url: "/pages/create/index?template=running-distance" });

    boards = [board("first"), board("second")];
    wx.request.mockImplementation(request);
    await act(async () => wx.hide());
    await act(async () => wx.show());
    expect(container.textContent).not.toContain("新建第一张榜");
    expect(container.querySelector(".play-list")).toBeNull();
    expect(container.querySelectorAll(".directory-row")).toHaveLength(2);
  });
  it("a forwarded card suggests a play in B without requesting A's board or creating anything", async () => {
    wx.getEnterOptionsSync.mockReturnValue({
      scene: 1044,
      query: { board: "A", template: template.id },
    });
    boards = [board("B")];
    await mount();
    expect(container.textContent).not.toContain("这张榜单不在本群。");
    expect(container.textContent).toContain("本群已有同规则的榜单。");
    expect(container.textContent).toContain("群友分享的规则");
    expect(container.querySelector(".group-board-list, .home-directory-heading, .home-content-turnable")).toBeNull();
    expect(container.querySelector(".existing-board")?.textContent).toContain("进行中");
    expect(container.textContent).toContain("另建一个榜单");
    expect(wx.navigateTo).not.toHaveBeenCalled();
    expect(
      wx.request.mock.calls.some(([options]) =>
        options.url.includes("/boards/") && !options.url.endsWith("/boards/B/title-art"),
      ),
    ).toBe(false);
    expect(
      wx.request.mock.calls.some(
        ([options]) =>
          options.url.endsWith("/boards") && options.method === "POST",
      ),
    ).toBe(false);
  });
  it("does not reshare a template hint when the receiving group cannot be verified", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", template: template.id } });
    wx.getGroupEnterInfo.mockRejectedValueOnce(new Error("offline"));
    await launch();
    expect(container.textContent).toContain("重新识别本群");
    expect(wx.share({ from: "menu" }).path).toBe("/pages/index/index");
  });

  it("does not switch to a different copy if the one chosen before hiding is removed", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", draft: "rules" } });
    boards = [{ ...board("B"), draftId: "rules" }, { ...board("second"), draftId: "rules" }];
    await launch();
    await clickButton("打开");
    expect(wx.share().path).toContain("board=B");
    await act(async () => wx.hide());
    boards = boards.slice(1);
    await act(async () => wx.show());
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(container.querySelector(".notebook-page-number, .shared-rules")).toBeNull();
    expect(wx.share().path).toBe("/pages/index/index");
  });
  it("keeps the group-only card local even if a linked copy exists here", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A" } });
    boards = [{ ...board("B"), sourceBoardId: "A" }];
    await mount();
    expect(container.querySelector(".notebook-page-number")).toBeNull();
    expect(container.textContent).toContain("跨群开同款");
    expect(container.querySelector(".group-board-list")).not.toBeNull();
    expect(wx.request.mock.calls.some(([o]) => o.url.endsWith("/boards/A"))).toBe(false);
  });

  it("opens recommendation setup in the destination without copying products or requesting the source", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", template: "recommendation" } });
    boards = [board("B")];
    await mount();
    expect(container.textContent).toContain("好物推荐榜");
    expect(container.textContent).not.toContain("跑步里程");
    await clickButton("给推荐榜取名");
    expect(wx.navigateTo).toHaveBeenCalledWith({ url: "/pages/create/index?kind=recommendation" });
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/") || o.url.endsWith("/boards"))).toBe(false);
  });

  it("allows a failed rules request to retry or leave via system back, without replaying the card", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", template: template.id } });
    const request = wx.request.getMockImplementation()!;
    wx.request.mockImplementation((options) => options.url.endsWith("/templates")
      ? Promise.reject(new Error("offline")) : request(options));
    await launch();
    expect(container.textContent).not.toContain("新建第一张榜");
    wx.request.mockImplementation(request);
    await clickButton("重新加载规则");
    expect(container.textContent).toContain("在本群创建");
    expect(container.textContent).toContain("累计");
    await clickButton("系统返回");
    expect(container.textContent).toContain("新建第一张榜");
    expect(wx.share().path).toBe("/pages/index/index");
    await act(async () => wx.hide());
    await act(async () => wx.show());
    expect(container.textContent).not.toContain("在本群创建");
  });

  it.each(["official", "custom"])("reopens the same forwarded %s card on the new local copy", async (kind) => {
    const isDraft = kind === "custom";
    const draftId = "rules";
    const query = { board: "A", ...(isDraft ? { draft: draftId } : { template: template.id }) };
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query });
    const request = wx.request.getMockImplementation()!;
    const copy = { ...board("B"), sourceBoardId: "A", ...(isDraft ? { draftId } : {}) };
    wx.request.mockImplementation(async (options) => {
      if (options.url.endsWith(`/drafts/${draftId}`))
        return { statusCode: 200, data: { data: { id: draftId, template, expiresAt: null } } };
      if (options.url.endsWith("/boards") && options.method === "POST") {
        boards = [board("unrelated"), copy];
        return { statusCode: 200, data: { data: copy } };
      }
      return request(options);
    });
    await mount();
    await clickButton("在本群创建");
    expect(wx.request).toHaveBeenCalledWith(expect.objectContaining({
      method: "POST",
      data: expect.objectContaining({ sourceBoardId: "A", ...(isDraft ? { draftId } : { templateId: template.id }) }),
    }));
    expect(wx.navigateTo).toHaveBeenCalledWith({ url: "/pages/board/index?id=B" });
    await act(async () => wx.hide());
    resetEntryNavigation();
    wx.request.mockClear();
    await act(async () => wx.show());
    expect(container.querySelector(".notebook-page-number")?.textContent).toBe("02 / 02");
    expect(wx.request.mock.calls.some(([o]) => o.url.endsWith("/boards/B"))).toBe(true);
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/A") || o.url.includes("/drafts/") || o.url.endsWith("/boards"))).toBe(false);
  });

  it("opens an older custom copy directly without fetching the source or draft", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", draft: "rules" } });
    boards = [{ ...board("B"), draftId: "rules" }];
    await mount();
    expect(container.querySelector(".notebook-page-number")?.textContent).toBe("01 / 01");
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/A") || o.url.includes("/drafts/"))).toBe(false);
  });

  it("offers the local board for a rules-only card even after its original draft expires", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { draft: "approved" } });
    boards = [board("unrelated"), { ...board("local"), draftId: "approved", sourceBoardId: "other" }];
    const request = wx.request.getMockImplementation()!;
    wx.request.mockImplementation((o) => o.url.includes("/drafts/")
      ? Promise.reject(new Error("expired")) : request(o));
    await mount();
    expect(container.querySelectorAll(".existing-board")).toHaveLength(1);
    expect(container.textContent).not.toContain("在本群创建");
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/drafts/"))).toBe(false);
    await clickButton("进行中");
    expect(wx.share().path).toContain("board=local");
  });

  it("lets a failed shared-draft load retry without creating an extra board", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { draft: "rules" } });
    const request = wx.request.getMockImplementation()!;
    let attempts = 0;
    wx.request.mockImplementation((o) => {
      if (!o.url.includes("/drafts/")) return request(o);
      if (!attempts++) return Promise.reject(new Error("offline"));
      return Promise.resolve({ statusCode: 200, data: { data: { id: "rules", template } } });
    });
    await mount();
    expect(container.querySelector(".play-list")).toBeNull();
    await clickButton("重新加载规则");
    expect(container.textContent).toContain("在本群创建");
    expect(wx.request.mock.calls.some(([o]) => o.url.endsWith("/boards"))).toBe(false);
  });

  it("offers a choice if several older custom boards match the shared draft", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1044, query: { board: "A", draft: "rules" } });
    boards = [{ ...board("B"), draftId: "rules" }, { ...board("second"), draftId: "rules" }];
    await mount();
    const choices = container.querySelectorAll<HTMLButtonElement>(".existing-board");
    expect(choices).toHaveLength(2);
    expect(container.querySelector(".notebook-page-number")).toBeNull();
    expect(container.textContent).not.toContain("这张榜单不在本群。");
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/A") || o.url.includes("/drafts/"))).toBe(false);
    await act(async () => choices[1].click());
    expect(container.querySelector(".notebook-page-number")?.textContent).toBe("02 / 02");
    await clickButton("第 2 页，共 2 页，返回目录");
    expect(container.querySelector(".notebook-page-number")).toBeNull();
    expect(container.querySelectorAll(".group-board-list .directory-row")).toHaveLength(2);
  });

  it("leaves a forwarded result in the destination directory, even if the link claims to carry rules", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1008, query: { board: "A", result: "1", template: template.id, draft: "other-rules" } });
    boards = [{ ...board("B"), sourceBoardId: "A", draftId: "other-rules" }];
    await mount();
    expect(container.textContent).toContain("名次和成绩不计入本群");
    expect(container.textContent).not.toContain("群友分享的规则");
    expect(container.querySelector(".notebook-page-number")).toBeNull();
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/A") || o.url.includes("/drafts/") || /\/boards$/.test(o.url) && o.method === "POST")).toBe(false);
  });
  it("still opens the exact result board in its source group", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1008, query: { board: "second", result: "1" } });
    boards = [board("first"), board("second")];
    await mount();
    expect(container.querySelector(".notebook-page-number")?.textContent).toBe("02 / 02");
    expect(container.textContent).not.toContain("名次和成绩不计入本群");
  });
  it("the same-group card opens its exact board among several", async () => {
    wx.getEnterOptionsSync.mockReturnValue({
      scene: 1044,
      query: { board: "second", template: template.id },
    });
    boards = [board("first"), board("second")];
    await mount();
    expect(container.querySelector(".notebook-page-number")?.textContent).toBe("02 / 02");
    expect(wx.navigateTo).not.toHaveBeenCalled();
  });
  it("returning via the ordinary entry clears group content and makes no group requests", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    boards = [board("first"), board("second")];
    await mount();
    await act(async () => wx.hide());
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1001 });
    act(() => invalidateGroupSession());
    resetEntryNavigation();
    wx.request.mockClear();
    await act(async () => wx.show());
    expect(container.textContent).toContain("博哥的小本儿");
    expect(container.textContent).not.toContain("位群友已进入");
    expect(
      wx.request.mock.calls.every(([options]) =>
        options.url.endsWith("/templates"),
      ),
    ).toBe(true);
  });
  it("a retained detail page re-enters through the home resolver without fetching old board data", async () => {
    await mount(Board);
    expect(wx.reLaunch).toHaveBeenCalledWith({ url: "/pages/index/index" });
    expect(wx.request).not.toHaveBeenCalled();
  });
  it("offers a return to WeChat and a retry when the group proof is lost", async () => {
    wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
    wx.getGroupEnterInfo.mockRejectedValue({ errMsg: "unavailable" });
    await mount();
    expect(container.textContent).toContain("从群聊继续");
    expect(container.textContent).not.toContain("新建第一张榜");
    expect(container.querySelector(".play-list")).toBeNull();
    expect(wx.navigateTo).not.toHaveBeenCalled();
    await clickButton("回微信");
    expect(wx.exitMiniProgram).toHaveBeenCalledTimes(1);
    wx.getGroupEnterInfo.mockResolvedValue({ encryptedData: "test", iv: "test" });
    boards = [board("local")];
    await clickButton("重新识别本群");
    expect(container.querySelectorAll(".group-board-list .directory-row")).toHaveLength(1);
  });

  it("retries the group proof during restart and restores the last verified notebook page", async () => {
    const original = { scene: 1044, query: { board: "first" } };
    wx.getEnterOptionsSync.mockReturnValue(original);
    wx.getGroupEnterInfo.mockRejectedValueOnce({ errMsg: "group is temporarily unavailable" });
    boards = [board("first"), board("reading")];
    setUpdateReturnBoard("reading");
    saveUpdateReturn(resolveEntry(original));
    vi.useFakeTimers();
    try {
      await mount();
      expect(container.querySelector(".page-skeleton")).not.toBeNull();
      await act(async () => vi.advanceTimersByTimeAsync(240));
      expect(wx.getGroupEnterInfo).toHaveBeenCalledTimes(2);
      expect(container.querySelector(".notebook-page-number")?.textContent).toBe("02 / 02");
      expect(wx.storage.size).toBe(0);
    } finally { vi.useRealTimers(); }
  });

  it("keeps an update recovery launch without a group out of all private requests", async () => {
    setUpdateReturnBoard("private-board");
    saveUpdateReturn(resolveEntry({ scene: 1044, query: { board: "private-board" } }));
    await mount();
    expect(container.textContent).toContain("更新好了");
    expect(container.textContent).not.toContain("每群一小本");
    expect(wx.login).not.toHaveBeenCalled();
    expect(wx.request.mock.calls.every(([o]) => o.url.endsWith("/templates"))).toBe(true);
    await clickButton("留在大厅");
    expect(container.textContent).toContain("每群一小本");
  });

  it("does not restore a board absent from the newly verified group after restart", async () => {
    const tools = { scene: 1158 };
    setUpdateReturnBoard("old-group-board");
    saveUpdateReturn(resolveEntry(tools));
    wx.getEnterOptionsSync.mockReturnValue(tools);
    boards = [board("new-group-board")];
    await mount();
    expect(container.querySelectorAll(".group-board-list .directory-row")).toHaveLength(1);
    expect(container.querySelector(".notebook-page-number")).toBeNull();
    expect(wx.request.mock.calls.some(([o]) => o.url.includes("/boards/old-group-board"))).toBe(false);
  });
});

it.each([false, true])("shows forwarded rules before new-board entry (existing board: %s)", async (hasBoard) => {
  wx.getEnterOptionsSync.mockReturnValue({
    scene: 1044,
    query: { board: "source-board", draft: "opaque-rules" },
  });
  boards = hasBoard ? [board("destination-board")] : [];
  const defaultRequest = wx.request.getMockImplementation()!;
  wx.request.mockImplementation((options) =>
    options.url.endsWith("/drafts/opaque-rules")
      ? Promise.resolve({
          statusCode: 200,
          data: {
            data: {
              id: "opaque-rules",
              template: { ...template, name: "自定义积分" },
              expiresAt: null,
            },
          },
        })
      : defaultRequest(options),
  );
  await mount();
  expect(container.textContent).toContain("自定义积分");
  expect(container.textContent).toContain("在本群创建");
  expect(container.textContent).toContain("只带入规则");
  expect(container.querySelector(".group-board-list, .home-directory-heading, .play-list, .home-content-turnable")).toBeNull();
  expect(container.textContent).not.toContain("新建第一张榜");
  expect(wx.navigateTo).not.toHaveBeenCalled();
  expect(
    wx.request.mock.calls.some(([options]) => options.url.includes("/boards/") && !options.url.endsWith("/boards/destination-board/title-art")),
  ).toBe(false);
  expect(
    wx.request.mock.calls.some(
      ([options]) =>
        options.url.endsWith("/boards") && options.method === "POST",
    ),
  ).toBe(false);
  await clickButton("查看本群");
  expect(container.querySelector(".shared-rules")).toBeNull();
  expect(container.textContent).toContain(hasBoard ? "新建榜单" : "新建第一张榜");
  expect(wx.share().path).toBe("/pages/index/index");
});

it("uses a verified same-group board before loading shared draft rules", async () => {
  wx.getEnterOptionsSync.mockReturnValue({
    scene: 1044,
    query: { board: "same", draft: "rules" },
  });
  boards = [board("same")];
  await mount();
  expect(container.querySelector(".notebook-page-number")?.textContent).toBe("01 / 01");
  expect(wx.navigateTo).not.toHaveBeenCalled();
  expect(
    wx.request.mock.calls.some(([options]) => options.url.includes("/drafts/")),
  ).toBe(false);
});

it("new custom ranking entry does not log in or create before the form is saved", async () => {
  await mount();
  await clickButton("先设计榜单");
  expect(wx.navigateTo).toHaveBeenCalledWith({ url: "/pages/create/index" });
  expect(wx.login).not.toHaveBeenCalled();
  expect(
    wx.request.mock.calls.some(([options]) => options.method === "POST"),
  ).toBe(false);
});

it("uses one real summary leader and preserves the actual joint-winner count", async () => {
  wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
  boards = [
    {
      ...board("with-results"),
      themeId: "midnight",
      summary: {
        leaders: ["甲", "乙", "丙"].map((name) => ({
          userId: name,
          displayName: name,
          score: "123",
          rank: 1,
          avatarVersion: null,
        })),
        participantCount: 8,
        winnerCount: 5,
      },
    },
    {
      ...board("empty"),
      summary: { leaders: [], participantCount: 0, winnerCount: 0 },
    },
  ];
  await mount();
  const cards = container.querySelectorAll(".directory-row");
  expect(cards[0].className).toContain("theme--midnight");
  expect(cards[0].querySelector(".directory-row-result")?.textContent).toContain("甲");
  expect(cards[0].querySelector(".directory-folio-number")?.textContent).toBe("01");
  expect(cards[0].querySelector(".directory-score-value")?.textContent).toBe("123");
  expect(cards[0].querySelector(".directory-score-unit")?.textContent).toBe("km");
  expect(cards[0].textContent).toContain("5 位并列第一");
  expect(cards[0].querySelector(".directory-row-art")).toBeNull();
  expect(cards[0].querySelector(".score-card-followers")).toBeNull();
  expect(cards[0].querySelector(".notebook-rim")).toBeNull();
  expect(cards[1].textContent).toContain("还没有成绩");
  expect(cards[1].querySelector(".directory-score-value")).toBeNull();
  expect(cards[1].querySelector(".score-card-portrait")).toBeNull();
});
it("opens creation from a single public entry without a theme picker or group data", async () => {
  await mount();
  expect(container.querySelector(".theme-choices")).toBeNull();
  expect(container.querySelector(".theme-preview")).toBeNull();
  expect(
    [...container.querySelectorAll("button")].filter((node) =>
      node.textContent?.includes("先设计榜单"),
    ),
  ).toHaveLength(1);
  await clickButton("先设计榜单");
  expect(wx.navigateTo).toHaveBeenCalledWith({
    url: "/pages/create/index",
  });
  expect(wx.login).not.toHaveBeenCalled();
  expect(container.querySelector(".card-leader")).toBeNull();
  expect(container.querySelector(".person-avatar")).toBeNull();
  expect(container.textContent).not.toContain("位有成绩");
});

it("lists every board without lifecycle labels, filters, or invented grouping", async () => {
  wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
  boards = [
    board("open"),
    { ...board("paused"), status: "paused" },
    board("closed", "closed"),
  ];
  await mount();
  const lists = container.querySelectorAll(".group-board-list");
  expect(lists).toHaveLength(1);
  expect(lists[0].querySelectorAll(".directory-row")).toHaveLength(3);
  expect(lists[0].querySelector(".board-list-status")).toBeNull();
  expect(container.textContent).not.toMatch(/进行中|已暂停|未结束|已结束/);
});

it("reserves physical native status and capsule space once in the shared header", async () => {
  wx.getWindowInfo.mockReturnValue({ statusBarHeight: 44, windowWidth: 390 });
  wx.getMenuButtonBoundingClientRect.mockReturnValue({
    top: 52,
    bottom: 84,
    left: 286,
    height: 32,
  });
  await mount();
  const frame = container.querySelector<HTMLElement>(".page-frame")!;
  expect(frame.style.getPropertyValue("--page-status-height")).toBe("44px");
  expect(frame.style.getPropertyValue("--page-capsule-clearance")).toBe(
    "112px",
  );
  expect(frame.style.getPropertyValue("--page-header-height")).toBe("48px");
  expect(container.querySelectorAll(".page-frame-header")).toHaveLength(1);
  expect(container.querySelector(".page-frame-header")?.textContent).toBe("博哥的小本儿");
  expect(container.querySelector(".brand-signature")?.textContent).toContain("博哥的小本儿");
  expect(wx.login).not.toHaveBeenCalled();
});
it("keeps a branded native header and one creation action in the group directory", async () => {
  wx.getEnterOptionsSync.mockReturnValue({ scene: 1158 });
  boards = [board("A"), board("B")];
  await mount();
  expect(container.querySelector(".brand-signature-name")?.textContent).toBe("博哥的小本儿");
  expect(container.querySelector(".home-directory-heading")?.textContent).toContain("目录");
  expect(container.querySelectorAll(".brand-mini-photo")).toHaveLength(1);
  const create = container.querySelector<HTMLButtonElement>(".group-create")!;
  expect(container.querySelectorAll(".group-create")).toHaveLength(1);
  await act(async () => create.click());
  expect(wx.navigateTo).toHaveBeenCalledWith({ url: "/pages/create/index" });
});
it("falls back to zero native inset when the host window API throws", async () => {
  wx.getWindowInfo.mockImplementation(() => {
    throw new Error("host unsupported");
  });
  await mount();
  const frame = container.querySelector<HTMLElement>(".page-frame")!;
  expect(frame.style.getPropertyValue("--page-status-height")).toBe("0px");
  expect(frame.style.getPropertyValue("--page-capsule-clearance")).toBe("0px");
  expect(container.textContent).toContain("发到微信群");
});
