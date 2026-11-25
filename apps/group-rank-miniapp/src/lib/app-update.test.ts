import { beforeEach, expect, it, vi } from "vitest";

const platform = vi.hoisted(() => ({
  onUpdateReady: vi.fn<(ready: () => void) => void>(),
  applyUpdate: vi.fn(),
  showModal: vi.fn(),
  getUpdateManager: vi.fn(),
  nativeMediaInProgress: vi.fn(),
}));

vi.mock("@tarojs/taro", () => ({
  default: {
    getUpdateManager: platform.getUpdateManager,
    showModal: platform.showModal,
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
