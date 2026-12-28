# Task Record: Yuanbo dialog and opening layout

- State: complete
- Mode: full
- Started: 2026-12-28
- Branch: main
- Request: 修复《极限售后》截图中的“今日资料”文字被遮挡和首屏等页面的布局。

## Acceptance Boundaries

- Functional: 资料完整可读，文字、头像、操作互不遮挡。开场与其他对话、地图信息层能清楚阅读，桌面和手机主操作可用。
- Verification: 按截图比例复现，检查进度变化后的资料、游戏首页、其他面板及站点首页；验证键盘和鼠标操作、窄屏和高分屏，运行游戏探针、Astro 测试和构建、agent:lint。
- Docs Sync: 仅涉及页面表现，路由、协议和数据不变。
- Safety: 仅限本地，保留用户验证服务，测试使用隔离存档。
- Archive: 完成后移至 .agents/tasks/archive/。

## Actions

- 用户提供了财务账单桌场景打开今日资料的截图。上一次探针仅验证菜单仍打开及按钮点击，未检查正文下沿。本地按 2000×984 复现。固定高度对话框容纳不下资料和四排操作，开场卡片与顶部信息栏也相交。
- 将今日资料和存档码改成原生模态框，提供滚动阅读区、可选择存档文本和始终可见的操作区。沿用场景暂停和选择逻辑。
- 调整工位首屏、短对话、选择卡、演出头像、地图提示、谈判和结局各自的可用区域，避免标题、角色和操作互相覆盖。
- 浏览器探针检查资料的最后一段和四个实际按钮的几何关系、滚动范围、超宽屏切换和短屏剧情。

## Iteration Log

- 第一轮反馈为高分屏调整后正文和按钮仍重叠，首页也有问题。
- 第一轮截图复测后发现手机老板场景中头像挡住历史条、长标题会碰到说话人、结算票据标签偏移，补上短屏布局。

## Deferred Verification

- 无。

## Decisions and Assumptions

- 优先处理游戏主画面，同时检查 Astro 根首页。Browser plugin not available，使用项目已有 Playwright 和本机 Chrome。

## Files Touched

- apps/frontend-astro/src/game/yuanbo/prologue.ts
- apps/frontend-astro/src/pages/bo/yuanbo-game.astro
- scripts/yuanbo-prologue-browser-probe.mjs
- .agents/tasks/archive/2026-12-28-yuanbo-dialog-layout.md

## Verification Evidence

- The flow under test is /bo/yuanbo-game/ → 开场、工位、财务章节、今日资料 → 信息完整可读、操作可达、无越界。
- 初次对照检查 Chrome，1280×720、2000×984、360×640、390×844 的资料均可滚到末尾，横向溢出为 0。验证了继续、导出码和 Esc，用隔离存档和模拟剪贴板避免写入个人环境。
- 站点 / 博新闻首页在 1280×720 和 360×640 未复现横向溢出和内容遮挡，未改动该页面。
- 首轮 pnpm probe:yuanbo、pnpm probe:yuanbo:objective、pnpm probe:yuanbo:browser 通过。
- 最终本地 Chrome 四种尺寸未出现页面报错。实测滚轮、End 键、导出、重开、导入、刷新、在桌面和手机布局间切换、章节 7 长资料及继续操作。
- pnpm probe:yuanbo:browser 含 4K 切换超宽屏、高 DPR 点击、普通桌面、390×844、360×640、剧情及结局分支，退出码 0。微调短屏结算徽章后再次单独运行 360×640 完整剧情并检查结算截图，通过。
- pnpm probe:yuanbo、pnpm probe:yuanbo:objective、pnpm test:astro（9 项）、pnpm run build:astro、pnpm agent:lint、git diff --check 通过。构建有既有大包和未提供 Sentry 令牌提示，未上传。未推送或发布。
- 本机 http://127.0.0.1:4321/bo/yuanbo-game/ 与 /retire/bo/yuanbo-game/ 均返回 200。根据用户需求保留本地预览进程。

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-28-yuanbo-dialog-layout.md`