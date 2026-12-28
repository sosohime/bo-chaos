# Task Record: Yuanbo map proportions

- State: complete
- Mode: full
- Started: 2026-12-28
- Branch: main
- Request: 修复高分屏下地图视觉比例和移动时人物与场景信息重叠的问题。

## Acceptance Boundaries

- Functional: 让主场景、角色、操作提示与说明有合理的相对大小。不能让角色在走动时踩到信息条，画布缩放后点击和走动仍准确。
- Verification: 复现 2000×984 财务图，测不同桌面尺寸及竖屏、鼠标与键盘，核对开场、主线各幕、资料和谈判。
- Docs Sync: 仅游戏呈现调整，路由、存档、规则和协议不变。
- Safety: 仅限本地测试，使用临时浏览器上下文并保留本机预览。
- Archive: 结束前归档。

## Actions

- 沿 Astro 游戏路由检查 Phaser 的世界、相机和画面信息摆放。原有桌面画布固定 960×540，账单展示和可走动的桌面叠在一起，场景说明与标签随世界放大。
- 桌面按窗口设置地图尺寸，分开办公室、任务栏、顶部状态、底部地点。把场景标签移出走动区域，工位消息使用同一侧栏。按可点击的物件定义绘制白板及打印机。
- 修正人物容器偏移，将桌面点击行走限制在办公室，保留 NPC、物件和消息互动。给浏览器检查增加用户图中财务桌坐标、侧栏点按和改变窗口后点击白板和人物的场景。

## Iteration Log

- 用户第二次反馈为游戏内地图的比例和构图，在财务场景移动时人物压到收费项目标签。
- 首轮剧情检查提示缺少“博哥要做”标记，恢复该目标标题后通过。复查开场、账单、上线、客户、资料、谈判和结局。调整高亮范围和非活动工位位置，避免高亮越界和转场后人物站在椅子上。

## Deferred Verification

- 无。

## Decisions and Assumptions

- 使用项目既有 Playwright 与本机 Chrome 做画面验证。
- 桌面地图按 16:10 至 21:9 自适应，更宽或更窄时等比居中。谈判和结局延用 16:9，竖屏手机维持独立布局。

## Files Touched

- apps/frontend-astro/src/game/yuanbo/prologue.ts
- scripts/yuanbo-prologue-browser-probe.mjs
- .agents/tasks/archive/2026-12-28-yuanbo-map-proportion.md

## Verification Evidence

- 本机 Chrome 通过临时脚本检查 2000×984 游戏开场、三条消息、财务账单桌、移动到截图位置和今日资料，并核对 1280×720、1440×900、390×844、1680×720 画面。未使用用户存档。
- pnpm probe:yuanbo、pnpm probe:yuanbo:objective、pnpm probe:yuanbo:browser 全部通过。按 2000×984 点击财务消息和右栏，走到财务桌右下，改为 1440×900 点击账单白板和财务姐，分别打开拆包和对话。还覆盖 4K、超宽屏、DPR 2、桌面及手机竖屏主线、资料滚动、谈判和结局。
- pnpm test:astro（9 项）、pnpm run build:astro、pnpm agent:lint 和 git diff --check 通过。仅本地构建，未上传 Sentry 源码映射，未发布。
- 本机 http://127.0.0.1:4321/bo/yuanbo-game/ 及 /retire/bo/yuanbo-game/ 返回 HTTP 200，保留本地服务供复核。

## Handoff / Archive Notes

- Final state: complete
- Archive path: `.agents/tasks/archive/2026-12-28-yuanbo-map-proportion.md`