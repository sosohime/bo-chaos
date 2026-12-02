import { beforeEach, expect, it, vi } from "vitest";

const platform = vi.hoisted(() => ({
  onUpdateReady: vi.fn<(ready: () => void) => void>(),
  applyUpdate: vi.fn(),
  showModal: vi.fn(),
  getUpdateManager: vi.fn(),
  nativeMediaInProgress: vi.fn(),
  options: vi.fn(),
  storage: new Map<string, unknown>(),
}));

vi.mock("@tarojs/taro", () => ({
  default: {
    getUpdateManager: platform.getUpdateManager,
    showModal: platform.showModal,
    getEnterOptionsSync: platform.options,
    setStorageSync: (key: string, value: unknown) => platform.storage.set(key, value),
    getStorageSync: (key: string) => platform.storage.get(key),
    removeStorageSync: (key: string) => platform.storage.delete(key),
  },
}));
vi.mock("./native-media", () => ({
  nativeMediaInProgress: platform.nativeMediaInProgress,
}));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  platform.getUpdateManager.mockReturnValue(platform);
  platform.showModal.mockResolvedValue({ confirm: true });
  platform.nativeMediaInProgress.mockReturnValue(false);
  platform.options.mockReturnValue({ scene: 1001 });
  platform.storage.clear();
});

it("registers once and only prompts after WeChat downloads an update", async () => {
  const { showAppUpdatePrompt } = await import("./app-update");
  showAppUpdatePrompt(false);
  showAppUpdatePrompt(false);
  expect(platform.onUpdateReady).toHaveBeenCalledTimes(1);
  expect(platform.showModal).not.toHaveBeenCalled();
  platform.showModal.mockResolvedValue({ confirm: true });
  const ready = platform.onUpdateReady.mock.calls[0][0];
  ready();
  ready();
  expect(platform.showModal).toHaveBeenCalledTimes(1);
  expect(platform.showModal).toHaveBeenCalledWith(expect.objectContaining({
    confirmText: "立即重启",
    showCancel: false,
  }));
  await vi.waitFor(() => expect(platform.applyUpdate).toHaveBeenCalledTimes(1));
});

it("restarts even when the platform dismisses the mandatory popup", async () => {
  const { showAppUpdatePrompt } = await import("./app-update");
  platform.showModal.mockResolvedValueOnce({ confirm: false, cancel: true });
  showAppUpdatePrompt(false);
  platform.onUpdateReady.mock.calls[0][0]();
  await vi.waitFor(() => expect(platform.applyUpdate).toHaveBeenCalledTimes(1));
});

it("retries a platform restart failure on the next foreground entry", async () => {
  const { showAppUpdatePrompt, hideAppUpdatePrompt } = await import("./app-update");
  platform.applyUpdate.mockImplementationOnce(() => { throw new Error("restart failed"); });
  showAppUpdatePrompt(false);
  platform.onUpdateReady.mock.calls[0][0]();
  await vi.waitFor(() => expect(platform.applyUpdate).toHaveBeenCalledTimes(1));
  hideAppUpdatePrompt();
  showAppUpdatePrompt(false);
  await vi.waitFor(() => expect(platform.applyUpdate).toHaveBeenCalledTimes(2));
});

it("holds a downloaded update during the background and photo-picker return", async () => {
  const { showAppUpdatePrompt, hideAppUpdatePrompt } = await import("./app-update");
  showAppUpdatePrompt(false);
  hideAppUpdatePrompt();
  platform.onUpdateReady.mock.calls[0][0]();
  showAppUpdatePrompt(true);
  expect(platform.showModal).not.toHaveBeenCalled();
  showAppUpdatePrompt(false);
  expect(platform.showModal).toHaveBeenCalledTimes(1);
});

it("keeps unsupported runtimes usable", async () => {
  const { showAppUpdatePrompt } = await import("./app-update");
  platform.getUpdateManager.mockReturnValue(undefined);
  expect(() => showAppUpdatePrompt(false)).not.toThrow();
  expect(platform.showModal).not.toHaveBeenCalled();
});

it("writes a one-time board locator before applying the update", async () => {
  const { showAppUpdatePrompt } = await import("./app-update");
  const { resolveEntry } = await import("./entry");
  const { setUpdateReturnBoard, takeUpdateReturn } = await import("./update-return");
  const options = { scene: 1008, query: { board: "shared-board" } };
  platform.options.mockReturnValue(options);
  setUpdateReturnBoard("reading-board");
  const reads: ReturnType<typeof takeUpdateReturn>[] = [];
  platform.applyUpdate.mockImplementationOnce(() => {
    reads.push(takeUpdateReturn(resolveEntry(options)), takeUpdateReturn(resolveEntry(options)));
  });
  showAppUpdatePrompt(false);
  platform.onUpdateReady.mock.calls[0][0]();
  await vi.waitFor(() => expect(platform.applyUpdate).toHaveBeenCalledTimes(1));
  expect(reads).toEqual([{ boardId: "reading-board" }, undefined]);
});

it("clears the locator when the platform fails to restart", async () => {
  const { showAppUpdatePrompt } = await import("./app-update");
  platform.options.mockReturnValue({ scene: 1158 });
  platform.applyUpdate.mockImplementationOnce(() => { throw new Error("restart failed"); });
  showAppUpdatePrompt(false);
  platform.onUpdateReady.mock.calls[0][0]();
  await vi.waitFor(() => expect(platform.applyUpdate).toHaveBeenCalledTimes(1));
  expect(platform.storage.size).toBe(0);
});

it("discards an expired recovery locator", async () => {
  const { resolveEntry } = await import("./entry");
  const { saveUpdateReturn, takeUpdateReturn } = await import("./update-return");
  const entry = resolveEntry({ scene: 1158 });
  const now = vi.spyOn(Date, "now").mockReturnValue(10_000);
  try {
    saveUpdateReturn(entry);
    now.mockReturnValue(70_001);
    expect(takeUpdateReturn(entry)).toBeUndefined();
    expect(platform.storage.size).toBe(0);
  } finally { now.mockRestore(); }
});
