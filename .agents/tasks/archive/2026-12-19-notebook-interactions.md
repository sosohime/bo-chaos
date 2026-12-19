# Task Record: 小本儿翻页、分享和切换恢复

- State: handoff
- Mode: full
- Started: 2026-12-19
- Branch: codex/notebook-interactions-dec19
- Request: 减少排行榜滑动误退出，改善本群、跨群分享及切换后回首页的问题。

## Acceptance Boundaries

- Functional: 排行榜和目录的单指翻页与纵向滚动分开，保留按钮翻页和返回目录。分享时能区分本群直达、跨群复用规则和本人战绩。相同入口回前台保留当前榜和位置，新卡片、群切换和普通入口遵守各自权限与路由。
- Verification: 先复现再回归，覆盖旧群迟到响应、群内唯一副本/多副本、个人卡和模板错误。执行小程序测试、类型检查、隔离构建、包体与 wcc、合成数据浏览器预览、pnpm agent:lint。
- Docs Sync: 同步小本儿产品行为、设计与任务记录，核对 L2 边界。
- Safety: 不改服务端、群凭证规则、数据模型、API 地址，不发真实卡片，不上传、发布、推送。真实微信退出手势、发送/取消、双群与设备热恢复均须单列。
- Archive: 结束前移至 .agents/tasks/archive/。

## Actions

- 主工作区在 codex/zym-sticker，含无关修改和未跟踪的旧版独立小程序。git fetch 确认 origin/main 为 e96f0d7，与 1.0.13 上传记录对应。新建隔离工作树并离线安装锁定依赖。
- 核对本群目录、独立详情页、建榜与原生选图、升级路径和 WXS 翻页。当前每次 App show 都清空会话并重置入口，首页移除阅读器，独立榜页 hide 清理后 reLaunch。
- 在 WXS 结束事件补识别快速横划，取消斜划、多指。内嵌阅读器和浮层用透明 page-container 接住系统返回，目录保留原生返回。代填和资料保存期间同步禁用返回。
- 区分前后台切换、新卡片和系统选图。切出榜页后清空展示数据，内存暂存当前榜 ID、群空间和本人 ID、位置及尚未提交的新成绩。重新核验身份与目录后恢复。独立榜页恢复最后翻到的榜，建榜表单同群验证失败可重试。
- 把本群、跨群放在榜面，个人战绩由本人选择。接收群单独看规则、已有同款和新建动作。推荐榜不复制内容，进创建页时预选推荐类型。
- 既有 Taro 默认将中文转为 ASCII 转义。调整本应用的 Terser 输出为 UTF-8，保留相同图片、字体、许可、编译与包体门槛。
- 修正浏览器预览固定返回示例游戏榜的问题。合成空榜只保存在当前标签页，支持再次打开同一张卡片。Esc 模拟系统返回。
- 独立工作树移至 ~/.codex/worktrees/notebook-interactions-dec19/bo-chaos，重新离线链接依赖。验证后仅写入该工作树的 apps/group-rank-miniapp/dist，未改主工作区和已打开的微信开发者工具工程。

## Decisions and Assumptions

- 功能属于独立 apps/group-rank-miniapp。用户所说切换包括群聊/微信分享返回和在小本儿中换榜。延续紧凑石墨纸面和共享浮层，以当前榜的操作为主，减少重复创建入口和不明确的“分享榜单”。
- 服务端核验的群与当前目录决定可打开的榜。临时位置只作显示定位，不当凭据，普通入口不展示旧私有内容。保留发布前的回退点 e96f0d7。
- 手机手动验收项目 GR-1 左右边缘/中央翻页、末页与滚动，GR-2 本群发送/取消后原位恢复，GR-3 发至另一群、首次明确建榜及再次直达，GR-4 新卡优先、切群、私聊与退后台恢复。状态均 pending。

## Files Touched

- apps/group-rank-miniapp 下的 config/index.ts、src/app.tsx、components 中的榜面与浮层、features/notebook-reader、lib 中的入口、恢复、分享、格式化和测试、native/notebook-corner/fold.wxs、pages/index 与 pages/create。
- scripts/group-rank-ui-preview 下的 api.ts、components.tsx、entry.ts 和 entry.test.ts。
- apps/group-rank-miniapp/{README,DESIGN}.md、docs/agent/ARCHITECTURE.md、openspec/specs/group-ranking/spec.md 和本记录。

## Verification Evidence

- 依赖安装成功。基线 349 通过，隔离生产构建 1,568,284 B，官方 wcc 通过。第一批新用例先出现 10 项失败，翻页与分享修改后剩 2 项，恢复流程后 361 项通过。第二批接收页与入口用例先出现 10 项失败，修改后 366 项通过且 typecheck 通过。
- 初次修改后 1,571,878 B，调整 Terser 之后同一版 1,560,862 B，加入接收页后 1,562,421 B。上限 1,572,864 B。
- Chrome 本地合成数据预览在 320×568、375×812、390×844、430×932 均无横向溢出。四个操作同排，高 44 px。实际拖动从第 1 页到 2、3 页，末页左划和斜划保留第 3 页，右划回第 2 页。打开记分后关闭，滚动位置均为 131 px。Esc 逐层从战绩浮层回榜页、目录。
- 核验第二榜的本群和跨群两张卡片的标题、路径及封面。普通卡无成绩，个人卡可按本人选择展示名次或名次与成绩。首次用官方模板、自定义草稿各建一张 0 人榜，再点同一规则卡分别打开原编号。已有同款优先「打开」，另建动作降级。误收本群卡和战绩卡均只提示回原群。
- 2026-12-19 19:04 CST，`pnpm exec vitest run apps/group-rank-miniapp/src scripts/group-rank-ui-preview/entry.test.ts` 26 个文件 391 项通过。新增用例覆盖异步核验中断、旧入口、身份变化、删除已选副本、恢复草稿和保存时的系统返回。小程序 `typecheck` 和临时严格 TypeScript 配置下的四个预览脚本均通过。
- `pnpm run verify` 通过。工具 1 项、后端 142 项、Astro 9 项及共享包、Nest 和 Astro 构建完成。常规环境跳过的数据库用例由 `python3 scripts/test-group-rank-database.py` 在一次性 PostgreSQL 上执行，31 项通过且已清理临时库。
- 在监听目录外使用 Taro CLI 执行 `build --type weapp`，使用仓库 `validate-candidate.py --promote` 通过官方 wcc、输入一致性、素材、包体、API 和无预览代码检查。51 文件共 1,564,939 B，余量 7,925 B，清单 SHA-256 为 `cddc23446ddd4f9cb504ebc570cc5b6dbb0ae72376fe6e96696ff153c46b56b3`。目标与清单逐文件一致，app.js 最后写入。10 个 JS 文件全部通过 `node --check`，包内可查到中文按钮与 page-container 返回事件。样式顺序、calc 和样式体积警告在同环境的主线构建也存在。

- `git diff --check` 与 `pnpm agent:lint` 通过。后者提示核对文档目录，已确认 AGENTS.md 第 28 行仍指向原有的 docs/agent/ARCHITECTURE.md，未新建或改名 L2 文档。

## Handoff / Archive Notes

- Final state: handoff
- 本地实现和候选包已完成。GR-1 至 GR-4 真机项仍为 pending。未使用真实群发消息，未上传、合并、发布或推送。
- Archive path: `.agents/tasks/archive/2026-12-19-notebook-interactions.md`
