# Task Record: Yuanbo high-resolution canvas fit

- State: complete
- Mode: full
- Started: 2026-12-28
- Branch: main
- Request: 修复《袁博の极限售后》页面在高分屏上的画面比例。

## Acceptance Boundaries

- Functional: 桌面游戏按原始 16:9 等比居中，尽量利用可见区域，无裁切、变形和点击偏移。保留竖屏手机布局。
- Verification: 本地验证常规桌面、宽屏、高分辨率和高 DPR、窗口调整及手机布局，运行游戏探针、Astro 测试和构建、pnpm agent:lint。
- Docs Sync: 不变更架构、命令、路由或数据模型，现有代理文档适用。
- Safety: 仅做本地开发验证，不操作生产环境或发布。
- Archive: 记录已移至 .agents/tasks/archive/。

## Actions

- 按路由查到 Astro 的 /bo/yuanbo-game/ 和 /retire/bo/yuanbo-game/ 共用同一页面和 Phaser 序章入口。
- 核实 1280px CSS 上限和 Grid、Phaser 两次居中导致画面在宽屏偏小且偏右下。
- 移除 CSS 画布尺寸强制覆盖，保留 Grid 居中并使用 Phaser FIT。保持布局坐标，按设备像素和视口调整绘制分辨率，桌面最高渲染到 3840×2160。
- 在桌面缩放时保留已打开的对话，修正镜头跟随和固定在屏幕的按钮、卡片的输入区域。
- 桌面谈判截图显示推荐语越过面板下沿，进度条压住目标说明，调整行距及进度条位置。
- 游戏浏览器探针增加画布几何与清晰度、超宽屏、窗口缩放保留菜单及真实点击检查。

## Iteration Log

- 首次反馈为高分屏比例异常。

## Deferred Verification

- 无。

## Decisions and Assumptions

- 未指定分辨率，分开验证 CSS 视口大小与设备像素比。桌面采用项目既有 960×540 逻辑布局。

## Files Touched

- `apps/frontend-astro/src/pages/bo/yuanbo-game.astro`
- `apps/frontend-astro/src/game/yuanbo/prologue.ts`
- `scripts/yuanbo-prologue-browser-probe.mjs`
- `.agents/tasks/archive/2026-12-28-yuanbo-screen-fit.md`

## Verification Evidence

- 工作区原无依赖，用 Corepack 获取指定的 pnpm 9.15.4，按现有锁文件安装 Astro 及根工作区依赖并编译 @mono/utils、@mono/const。
- 内置浏览器主机不可用，使用仓库 Playwright 与本机 Chrome 检查本地 `http://127.0.0.1:4321/retire/bo/yuanbo-game/?qa=1` 及不带 /retire 前缀的路由，拦截统计脚本。
- 原始截图在 2560×1440 下画布为 1280×720，左上角 (960, 540)。桌面更改窗口大小会关闭开场对话。
- 首轮验证：常规桌面、高 DPR、手机点击开场按钮和老板消息成功。游戏全流程浏览器探针、静态探针、目标审计、Astro 9 项测试及 agent:lint 通过。
- 最终截图验证：2560×1440、3840×2160 均填满视口，3440×1440 下画面为 2560×1440，左右各 440px。1280×800 上下各 40px。1920×1080（DPR 2）画布像素为 3840×2160。390×844（DPR 3）保留竖屏布局，1366×768（DPR 1.25）与 1920×1200（DPR 1.5）居中。无页面或控制台报错。对比图位于本地 `tmp/yrpg-fit/`。
- `pnpm probe:yuanbo:browser` 通过，包括 4K 切换至超宽屏保留菜单、实际点击与全剧情回归。复核桌面谈判和结局截图，推荐语和目标说明完整可见。
- `pnpm probe:yuanbo`、`pnpm probe:yuanbo:objective`、`pnpm test:astro`、`pnpm run build:astro`、`pnpm agent:lint`、`git diff --check` 通过。两个游戏入口均已构建。未上传 Sentry 资源，未部署。
- 已停止本次启动的本地 Astro 服务器，确认 4321 端口不再监听。

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-28-yuanbo-screen-fit.md`