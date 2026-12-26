import activities from './lighthouse-activities.json';
import { sitePath } from '../lib/site-paths';

export type NewsCategory = '产品动态' | '公开分享' | '实践与观点' | '人物资料';

export interface NewsRecord {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  source: string;
  sourceType: string;
  url: string;
  publishedAt?: string;
  observedAt?: string;
  highlights?: string[];
  paragraphs?: string[];
  context?: string;
  tags?: string[];
  personFeatured?: boolean;
}

const latestReviewDate = '2026-12-26';

export const categories: NewsCategory[] = [
  '产品动态',
  '公开分享',
  '实践与观点',
  '人物资料',
];

// Permanent curated records generate stable /news/[slug]/ pages.
// Product radar observations stay outbound so volatile product links never leave dead indexed pages.
export const editorialRecords: NewsRecord[] = [
  {
    id: 'huxiu-personal-agent-lightvela',
    title: '虎嗅年底盘点大厂 Personal Agent：腾讯轻量云 LightVela 入列',
    summary:
      '虎嗅梳理了腾讯、字节、蚂蚁、京东、美团、百度年底在 Personal Agent 赛道的布局，腾讯轻量云团队推出的 LightVela 与微信“小微”、元宝“小元”一同被列为腾讯侧代表产品。',
    category: '产品动态',
    source: '虎嗅网',
    sourceType: '媒体报道',
    url: 'https://www.huxiu.com/article/4916328.html',
    publishedAt: '2026-12-23',
    observedAt: latestReviewDate,
    tags: ['LightVela', 'Personal Agent', '行业观察'],
    highlights: [
      '腾讯系在个人 AI 助理方向多线并行：微信小微、元宝小元，以及轻量云团队的 LightVela。',
      'LightVela 定位云端托管个人 AI 助理，主打接入微信、QQ 等高频聊天工具。',
      '报道同时引用 QuestMobile 12 月首周数据，指出整个赛道虽热闹但实际日用留存仍在早期。',
    ],
    paragraphs: [
      '2026 年底，国内几家大厂密集推出个人 AI 助理产品。虎嗅 12 月 23 日的报道把腾讯、字节、蚂蚁、京东、美团和百度的最新动作放在同一张表里做了横向盘点。',
      '在腾讯侧，除了依托微信和小程序生态的“小微”、元宝团队的“小元”，腾讯轻量云团队推出的 LightVela 也被单独列出——和偏 App 形态的产品不同，它把重心放在云端常驻托管，并支持直接连入微信、QQ 等现有聊天入口。',
      '文章也泼了点冷水：结合 QuestMobile 12 月第一周的周活统计来看，大厂在 Personal Agent 上普遍在做卡位投入，离真正跑出高频刚需还有一段路要走。',
    ],
    context:
      '整理自虎嗅网 2026-12-23 公开报道，仅涉及产品与行业动态，不代表袁博个人观点。',
  },
  {
    id: 'qclaw-migrate-to-lighthouse',
    title: 'QClaw 停运前，腾讯轻量云发布 OpenClaw 上云迁移指南',
    summary:
      '随着本地客户端 QClaw 于 12 月下旬下线，腾讯轻量云给出四步迁移方案，帮助用户把原有配置和记忆迁到轻量服务器 7×24 小时运行。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方指南',
    url: 'https://cloud.tencent.com/developer/article/2798748',
    publishedAt: '2026-12-01',
    observedAt: latestReviewDate,
    tags: ['OpenClaw', 'QClaw', 'Lighthouse'],
    highlights: [
      '解决本地运行 AI 助手一合盖断网、定时任务中断的问题。',
      '使用轻量云 OpenClaw 预置镜像，四步即可迁移本地数据与配置。',
      '文中配套的免费迁移活动已于 12 月 24 日截止，迁移流程本身仍可参考。',
    ],
    paragraphs: [
      '不少用户最早通过本地客户端接触 OpenClaw 类个人 AI 助手，但跑在自己笔记本上很快会遇到限制：合盖即断线，定时任务和手机端远程消息都没法稳定执行。',
      '2026 年 12 月 1 日，腾讯轻量云面向即将停运的 QClaw 用户发布迁移指南，步骤比较直接：用预置 OpenClaw 镜像创建轻量服务器，把本地配置和记忆文件导入，再接回常用聊天通道，就能转成云端 7×24 小时在线。',
      '原文附带的免费申领和续费活动到 12 月 24 日已经结束，但整套迁移步骤对准备把本地 Agent 搬上云的用户依然适用。',
    ],
    context:
      '整理自腾讯轻量云 2026-12-01 官方文章。属产品动态，不代表袁博个人表态。',
  },
  {
    id: 'lighthouse-loopforge-quickstart',
    title: '轻量云上线 LoopForge 一键镜像，开源仓库达 7.2k Stars',
    summary:
      '腾讯轻量云发布 LoopForge 快速部署教程，通过预置镜像省去 Docker 环境配置；截至 12 月底，GitHub 仓库已更新至 v0.4.6 并突破 7.2k Stars。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方教程',
    url: 'https://cloud.tencent.com/developer/article/2788300',
    publishedAt: '2026-11-19',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'Coding Agent', 'Lighthouse'],
    highlights: [
      'Lighthouse 提供预置镜像，免手动配置 Docker 与依赖，可直接跑通完整示例。',
      '支持编排 CodeBuddy、Codex、Claude Code 等编程 Agent，并带人工审批节点。',
      '截至 2026-12-26，GitHub 仓库已达 7.2k Stars，12 月 20 日发布 v0.4.6。',
    ],
    paragraphs: [
      '腾讯轻量云在 2026 年 11 月 19 日发布 LoopForge 快速上手教程，给出在 Lighthouse 上用预置镜像一键拉起平台并跑通两个实际案例的完整步骤。',
      '相比直接在本地终端跑多个编程 Agent，LoopForge 把任务拆解、沙箱执行、测试验证和人工审批串联成标准流程，方便团队复用，也避免笔记本合盖导致任务中断。',
      '开源后项目迭代较快：截至 12 月 26 日，GitHub 仓库已达 7.2k Stars；12 月 20 日发布的 v0.4.6 固定了平台镜像与浏览器 sidecar 摘要并支持自定义国内镜像加速，12 月 25 日又放出了 loopforge-dsh 插件预发布版。',
    ],
    context:
      '教程发布于 2026-11-19，仓库版本与 Star 数于 2026-12-26 核对自 github.com/Tencent/LoopForge。',
  },
  {
    id: 'loopforge-open-source-launch',
    title: '腾讯轻量云团队开源 LoopForge：内部 20+ 业务落地，月交付 200+ 单',
    summary:
      '针对团队使用 Coding Agent 时上下文割裂、质量难控和盯场耗时等问题，腾讯轻量云团队开源云端 AI 研发平台 LoopForge，并复盘了五步工程实践。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 小腾资讯君',
    sourceType: '开源发布',
    url: 'https://developer.cloud.tencent.com/article/2779233',
    publishedAt: '2026-11-09',
    observedAt: latestReviewDate,
    tags: ['LoopForge', '开源', 'AI 研发'],
    highlights: [
      '开源前已在腾讯内部 20 多个业务落地，单月自动交付 200+ 需求与日常单据。',
      '核心围绕五件事：7×24 云端工作区、多角色共享会话、SOP 流水线、自动化调度和复盘门禁。',
      '所有 Agent 跑在 Docker 沙箱里，需求进、MR 出，人只在关键节点审批。',
    ],
    paragraphs: [
      '单人用 Claude Code 或 Codex 写代码效率很高，但放到团队协作里很快会碰到新瓶颈：每人开三五个会话就盯不过来，上下文散在各自电脑里，自由发挥写出来的代码也缺少统一验收标准。',
      '2026 年 11 月 9 日，腾讯轻量云团队发文宣布开源云端 AI 研发平台 LoopForge，披露这套工作流已经在内部 20 多个业务投入使用，单月自动完成 200 多个需求和日常单据交付。',
      '文章系统拆解了从单机跑 Agent 到团队流水线的五步演进：把执行搬到云端 Docker 沙箱，用刚性 SOP 串起规划、实现、评审和测试，在关键节点设置人工审批门，并把踩过的坑沉淀为后续运行的自动检查项。',
    ],
    context:
      '整理自腾讯云开发者社区 2026-11-09 开源发布文章，属腾讯轻量云团队开源动态。',
  },
  {
    id: 'orcaterm-rendering-optimization',
    title: 'OrcaTerm 客户端渲染优化实录：vtebench 耗时降低 92%–100%',
    summary:
      '腾讯云智能终端 OrcaTerm 团队公开了 Tauri 客户端（Rust + xterm.js）的性能调优过程，解决高频日志刷屏卡顿问题，将渲染耗时压低 92%–100%。',
    category: '实践与观点',
    source: 'OrcaTerm 官方博客',
    sourceType: '技术博客',
    url: 'https://orcaterm.com/blog/terminal-rendering-optimization',
    publishedAt: '2026-10-19',
    observedAt: latestReviewDate,
    tags: ['OrcaTerm', 'Tauri', '性能优化'],
    highlights: [
      'OrcaTerm 最初服务于云服务器与轻量云 Web 终端，现已推出 Tauri 桌面客户端。',
      '客户端由 Rust 后端处理 PTY/SSH 与 IPC，React + xterm.js 负责前端流控和渲染。',
      '在业内常用的 vtebench 基准测试下，整套优化把终端渲染耗时降低了 92%–100%。',
    ],
    paragraphs: [
      'OrcaTerm 最早是腾讯云云服务器、轻量云和 TKE 的网页终端，后来扩展出支持本地与云端连接的桌面客户端，底层采用 Tauri 架构：Rust 后端负责 PTY/SSH 连接与协议解析，React 前端基于 xterm.js 做界面渲染和流控。',
      '2026 年 10 月 19 日，OrcaTerm 团队在官方博客详细拆解了客户端渲染优化全过程。高频构建日志持续刷屏和大段文本滚动时，数据经过 PTY、IPC、流控队列再到前端绘制，任何一环堵住都会导致输入发粘、滚动掉帧。',
      '团队用 vtebench 做了可复现的横向压测，逐步定位并重构瓶颈链路，最终将整体渲染耗时压低 92%–100%。',
    ],
    context:
      '整理自 OrcaTerm 官方博客 2026-10-19 技术文章，完整基准测试数据与链路图见原文。',
  },
  {
    id: 'workbuddy-lighthouse-ops',
    title: 'WorkBuddy 接入轻量云，支持对话查实例、改防火墙和排障',
    summary:
      '腾讯云轻量云接入 WorkBuddy 推出“轻量云专家”助手，授权后可直接用自然语言查询服务器状态、调整防火墙端口并辅助排查常见故障。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方发布',
    url: 'https://cloud.tencent.com/developer/article/2727729',
    publishedAt: '2026-08-17',
    observedAt: latestReviewDate,
    tags: ['WorkBuddy', 'AI 运维', 'Lighthouse'],
    highlights: [
      '完成 OAuth 授权后，通过对话即可查看名下实例信息和运行状态。',
      '支持直接配置防火墙端口与安全规则，减少翻找控制台菜单的成本。',
      '服务异常时可先让助手拉取状态做初步排查，降低个人运维门槛。',
    ],
    paragraphs: [
      '多数轻量应用服务器用户并非专职运维，平时跑个站点或小服务，遇到需要开端口、查负载或者排查网站打不开时，经常要在控制台和命令行之间来回切换。',
      '2026 年 8 月 17 日，腾讯云将 Lighthouse 与 WorkBuddy 打通，上线“轻量云专家”运维助手。授权账号后，直接发送自然语言即可查询实例状态、修改防火墙规则，遇到常规报错也能先让助手拉日志做一轮定位。',
      '和稍后上架的 Lighthouse MCP Server 一样，这一步把轻量云的日常维护也往对话式操作推进了一截。',
    ],
    context:
      '整理自腾讯轻量云 2026-08-17 官方文章，原文配套活动已过，功能说明以当前控制台为准。',
  },
  {
    id: 'lighthouse-deepseek-harness',
    title: '轻量云上线 DeepSeek Harness 模板，在云端沙箱跑编码 Agent',
    summary:
      '腾讯轻量云提供 DeepSeek Harness 预置应用模板，免去手动安装依赖，创建实例后填入 API Key 即可通过浏览器 WebUI 启动编码会话。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方教程',
    url: 'https://cloud.tencent.com/developer/article/2726642',
    publishedAt: '2026-08-14',
    observedAt: latestReviewDate,
    tags: ['DeepSeek', 'Coding Agent', '应用模板'],
    highlights: [
      '应用模板预装运行环境与 WebUI，开实例填好 DeepSeek API Key 即可启动。',
      '直接在浏览器创建工作区运行编码任务，不占用本机资源。',
      '云端环境与本机隔离，避免高权限编码 Agent 误改本地文件。',
    ],
    paragraphs: [
      '能读写文件、执行 Shell 命令的编码 Agent 很实用，但直接跑在本机容易误操作本地目录。放到独立的云端轻量服务器里，环境干净，随时可以重装。',
      '2026 年 8 月 14 日，腾讯轻量云发布 DeepSeek Harness 部署教程，配套上线预置应用模板。开通实例后只需配置 DeepSeek API 密钥、建立工作区，即可从浏览器进入安全 WebUI 跑起编码会话。',
      '从 OpenClaw、Hermes 到 DeepSeek Harness 和 LoopForge，轻量云在 2026 年持续把热门开源 Agent 做成开箱即用的预置镜像。',
    ],
    context:
      '整理自腾讯轻量云 2026-08-14 官方教程，具体镜像版本和配置步骤见原文。',
  },
  {
    id: 'lighthouse-agent-console',
    title: 'Lighthouse Agent 控制台升级：一个面板管好多个智能体',
    summary:
      '腾讯轻量云升级 Lighthouse Agent 控制台，统一纳管 OpenClaw、Hermes 等实例上的智能体，并补齐群聊、定时任务、云桌面和微信/QQ 接入。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方公告',
    url: 'https://cloud.tencent.com/developer/article/2710300',
    publishedAt: '2026-07-16',
    observedAt: latestReviewDate,
    tags: ['Lighthouse Agent', 'OpenClaw', 'Hermes'],
    highlights: [
      '统一纳管 OpenClaw、Hermes 等主流开源智能体，集中查看状态与用量。',
      '新增 Agent 群聊协作、定时任务、云桌面视图、@技能和独立模型配置。',
      '支持接入微信、QQ 和企业微信，直接在日常聊天工具里调用。',
    ],
    paragraphs: [
      '手里同时运行两三个不同用途的云端 Agent 后，分别登录 SSH 改配置、查状态很快就会变得繁琐。',
      '2026 年 7 月 16 日，腾讯轻量云推出新版 Lighthouse Agent 控制台，把多实例上的智能体收拢到同一面板管理：可以单独配模型和权限、把多个 Agent 拉进群聊分工、设置定时任务，也支持打开云桌面直接查看界面操作。',
      '通道方面直接打通了微信、QQ 和企业微信，不需要额外折腾第三方客户端即可在手机和电脑上随时调用。',
    ],
    context:
      '整理自腾讯轻量云 2026-07-16 官方升级介绍，功能细节以腾讯云控制台当前版本为准。',
  },
  {
    id: 'lighthouse-cross-border-ai',
    title: '袁博公开分享：Lighthouse 赋能跨境电商 AI 新增长',
    summary:
      '公开演示材料记录了袁博以腾讯云轻量应用服务器产品经理身份，分享 Lighthouse 在跨境电商多店隔离、独立站建站与 AI 工具部署中的方案。',
    category: '公开分享',
    source: '发现报告',
    sourceType: '演讲资料',
    url: 'https://www.fxbaogao.com/detail/5518348',
    publishedAt: '2026-07-07',
    tags: ['袁博', '跨境电商', 'Lighthouse'],
    personFeatured: true,
    highlights: [
      '资料封面署名：腾讯云轻量应用服务器产品经理 袁博。',
      '面向跨境卖家的两类高频需求：多店铺环境隔离防关联，以及低运维部署独立站与 AI 工具。',
      '结合全球节点、独立公网 IP、固定套餐与应用镜像，降低中小团队上手门槛。',
    ],
    paragraphs: [
      '跨境电商团队的痛点比较集中：多平台、多店铺需要稳定独立的网络环境，同时又想接入独立站、AI 客服和自动化工具，但多数小团队没有专职运维。',
      '2026 年 7 月收录于发现报告的这份公开演讲资料中，袁博以腾讯云轻量应用服务器产品经理身份，从实际业务场景出发，介绍了 Lighthouse 用固定套餐、海外地域节点、独立 IP 和预置应用镜像承接跨境业务与 AI Agent 部署的方案。',
      '这份材料把轻量云原本成熟的跨境出海场景和 2026 年新起的 AI 托管需求串到了一起，完整内容可在原页面查阅。',
    ],
    context:
      '来源为发现报告公开演讲资料页，可核对分享主题与职务署名，完整 PPT 请前往原站查看。',
  },
  {
    id: 'enterprise-cloud-architecture',
    title: '企业信息化系统上云与安全管理重构实践（袁博方案）',
    summary:
      '腾讯云开发者社区公开实践文章记录了袁博提出的企业上云与安全管理架构，重点拆解分阶段上云路径规划和跨 VPC 资产统一纳管。',
    category: '实践与观点',
    source: '腾讯云开发者社区',
    sourceType: '技术文章',
    url: 'https://cloud.tencent.com/developer/article/2679014',
    publishedAt: '2026-05-31',
    tags: ['袁博', '企业上云', '跨 VPC'],
    personFeatured: true,
    highlights: [
      '原文明确署名：企业信息化系统上云与安全管理架构由袁博提出。',
      '重点解决中小企业上云的两道坎：业务迁移先后顺序与跨 VPC 资产统一纳管。',
      '同日社区另一篇上云实践文章（article/2679032）亦注明其 10 年+ 云计算从业背景。',
    ],
    paragraphs: [
      '不少中小企业的 IT 系统是多年零散拼起来的，官网、内部系统和数据库分布在不同机器与网段里，整体上云时既担心业务中断，也容易留下网络和权限隐患。',
      '2026 年 5 月 31 日，腾讯云开发者社区发布公开实践文章，介绍了由袁博提出的企业信息化系统上云与安全管理架构：先理顺各业务模块的上云次序，再把分散在多个 VPC 里的云上资产收拢统一纳管，同步补齐零信任接入与安全基线。',
      '整套方案偏工程落地，适合正在规划小微企业上云改造的团队拿来对照参考。',
    ],
    context:
      '整理自腾讯云开发者社区 2026-05-31 公开文章，保留原文对架构提出者的署名。',
  },
  {
    id: 'token-and-daa',
    title: '袁博受访谈智能体生态：DAA 看广度，Token 看深度',
    summary:
      '在华夏时报关于 OPC 与智能体赛道的报道中，袁博提出评估生态不能只看单一指标，需要把 DAA（使用广度）和 Token 消耗（使用强度）合起来看。',
    category: '实践与观点',
    source: '华夏时报（东方财富转载）',
    sourceType: '媒体采访',
    url: 'https://wap.eastmoney.com/a/202605163739376785.html',
    publishedAt: '2026-05-16',
    tags: ['袁博', 'OPC', 'Token', 'DAA'],
    personFeatured: true,
    highlights: [
      '华夏时报报道中，袁博以资深 OPC 专家身份接受采访。',
      'DAA 反映有多少人、多少场景在用，Token 消耗反映实际使用强度。',
      '两个维度交叉看，才能区分短期尝鲜与真实高频使用。',
    ],
    paragraphs: [
      '2026 年上半年国内掀起一波“百虾混战”，各大平台都在推个人智能体和超级个体（OPC）生态，各类注册数和尝鲜数据满天飞。',
      '在华夏时报 5 月 16 日的报道中，袁博提出一个很实际的判断标准：衡量智能体生态是否健康，不能只看单一数字——DAA 体现的是使用广度，Token 消耗体现的是使用强度，两者结合才能看出用户是真的拿它干活，还是点开玩两天就走。',
      '这个视角很贴近一线云产品经理观察留存和真实算力消耗的习惯，年底回头看依然站得住脚。',
    ],
    context: '摘自华夏时报公开发表并由东方财富转载的报道，受访称谓按原文保留。',
  },
  {
    id: 'tencent-hq-openclaw-lighthouse',
    title: '深圳腾讯大厦楼下千人排队：腾讯云工程师现场免费装 OpenClaw',
    summary:
      '2026 年 3 月 6 日，腾讯在深圳总部北广场举办 OpenClaw 免费安装活动，由腾讯云 Lighthouse 工程师现场协助部署，当日轻量云部署量创历史峰值。',
    category: '产品动态',
    source: '凤凰网科技（快科技）',
    sourceType: '媒体报道',
    url: 'https://tech.ifeng.com/c/8rH2FgptlNE',
    publishedAt: '2026-03-06',
    observedAt: latestReviewDate,
    tags: ['OpenClaw', 'Lighthouse', '线下活动'],
    highlights: [
      '活动在深圳腾讯大厦北广场举行，现场排起长队，参与者覆盖各年龄段。',
      '腾讯云 Lighthouse 工程师提供一站式部署、模型配置和微信/企微通道打通。',
      '报道称腾讯云是国内首个提供 OpenClaw 应用模板的云平台，当日部署规模创产品发布以来峰值。',
    ],
    paragraphs: [
      '2026 年开春开源 AI 智能体 OpenClaw 爆火，但本地安装和配置门槛拦住了不少普通用户，社交平台上甚至冒出几百元一次的付费代装服务。',
      '3 月 6 日，腾讯直接在深圳腾讯大厦北广场摆摊办了一场免费安装活动，现场由腾讯云 Lighthouse 工程师手把手帮忙在轻量服务器上完成部署、模型配置和聊天通道接入，短短几小时内便有数百个实例落地。',
      '作为国内首个上线 OpenClaw 预置应用模板的云平台，腾讯云轻量应用服务器当日部署规模冲上产品发布以来的最高峰，也拉开了 2026 年一整年轻量云围绕 AI Agent 持续发力的序幕。',
    ],
    context:
      '整理自凤凰网科技转载快科技 2026-03-06 公开报道，属产品与行业事件记录。',
  },
  {
    id: 'tencent-cloud-lecturer',
    title: '腾讯云开发者学习中心讲师页：袁博',
    summary:
      '腾讯云开发者学习中心官方讲师页注明：袁博 2013 年加入腾讯云，长期从事云计算产品服务与策划，现负责 Lighthouse 产品策划，为腾讯云认证讲师。',
    category: '人物资料',
    source: '腾讯云开发者学习中心',
    sourceType: '官方页面',
    url: 'https://cloud.tencent.cn/developer/learning',
    observedAt: '2026-08-18',
    tags: ['袁博', '腾讯云认证讲师'],
    personFeatured: true,
    highlights: [
      '2013 年加入腾讯云，十余年云计算产品服务与策划经验。',
      '现任腾讯云轻量应用服务器（Lighthouse）产品经理。',
      '腾讯云认证讲师，长期面向开发者和企业做上云分享。',
    ],
    paragraphs: [
      '腾讯云开发者学习中心的官方讲师页给出了袁博最简明的公开履历：2013 年加入腾讯云，长期负责云计算产品服务与策划，目前聚焦轻量应用服务器（Lighthouse），同时担任腾讯云认证讲师。',
      '站内“博退休”倒计时以 2013 年为起点往后数 15 年定下 2028 年目标日，年份出处即来自这份官方公开资料。',
    ],
    context: '源自腾讯云开发者学习中心公开页面，日期为本站核对日期。',
  },
  {
    id: 'lighthouse-speaker-profile',
    title: '腾讯云开发者社区沙龙讲师库：袁博',
    summary:
      '腾讯云开发者社区沙龙讲师库收录袁博为轻量云高级产品经理，简介涵盖轻量应用服务器产品规划、运营工作与企业上云经验分享。',
    category: '人物资料',
    source: '腾讯云开发者社区',
    sourceType: '官方页面',
    url: 'https://cloud.tencent.com/developer/salon/speakers?initial=Y&page=1',
    observedAt: '2026-08-18',
    tags: ['袁博', '沙龙讲师', '轻量云'],
    personFeatured: true,
    highlights: [
      '沙龙讲师库职务标注为：轻量云高级产品经理。',
      '简介涵盖轻量应用服务器产品经理、运营以及企业上云实践分享。',
      '不同官方页面的职务表述按原文各自保留，不做合并改写。',
    ],
    paragraphs: [
      '在腾讯云开发者社区的沙龙讲师名录里，袁博的职务标注为“轻量云高级产品经理”，介绍围绕轻量应用服务器的产品策划、日常运营和企业上云经验展开。',
      '两份官方页面发布时期不同、职务称谓略有差异，本站均按原页面如实记录。',
    ],
    context: '源自腾讯云开发者社区沙龙讲师库公开条目，日期为本站核对日期。',
  },
];

function formatActivityTitle(item: (typeof activities.items)[number]) {
  if (item.title.startsWith('云端托管个人 AI Agent')) {
    return new URL(item.url).hostname === 'lightvela.com'
      ? 'LightVela：云端托管个人 AI Agent'
      : '云端托管个人 AI Agent';
  }
  const deployment = item.title.match(/^云端一键部署\s+(OpenClaw|Hermes)/);
  if (deployment) return `${deployment[1]} 云端一键部署`;
  return item.summary || item.title;
}

function formatActivitySummary(item: (typeof activities.items)[number]) {
  if (item.url.includes('orcaterm.com')) {
    return '腾讯云 AI 智能终端客户端开放公测，支持自然语言生成命令与排障，覆盖桌面端、网页端和小程序。';
  }
  if (item.url.includes('lightvela.com')) {
    return '腾讯轻量云团队推出的免运维个人 Agent 托管平台，无需自备服务器，选定模型和工具即可 7×24 小时云端运行。';
  }
  return item.summary || item.title;
}

const currentProductObservations: NewsRecord[] = [
  {
    id: 'loopforge-github-releases',
    title: 'LoopForge 达 7.2k Stars：v0.4.6 支持国内镜像，dsh 插件发预发布版',
    summary:
      'v0.4.6（12-20）固定了平台镜像与浏览器 sidecar 摘要并支持 MIRROR 变量加速拉取；12-25 又发布 loopforge-dsh 0.0.1-rc.3。',
    category: '产品动态',
    source: 'GitHub · Tencent/LoopForge',
    sourceType: '开源仓库',
    url: 'https://github.com/Tencent/LoopForge/releases',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'GitHub', '开源'],
  },
  {
    id: 'lightvela-december-updates',
    title: 'LightVela 12 月更新：应用连接器支持 QQ 邮箱',
    summary:
      '在应用连接器授权 QQ 邮箱后，云端 Bot 可直接搜索和阅读收件箱邮件，无需手动转发或粘贴。',
    category: '产品动态',
    source: 'LightVela 更新日志',
    sourceType: '2026年12月',
    url: 'https://lightvela.com/changelog',
    observedAt: latestReviewDate,
    tags: ['LightVela', 'QQ 邮箱', '应用连接器'],
  },
  {
    id: 'lightvela-november-updates',
    title: 'LightVela 11 月更新：腾讯文档/会议连接器、侧边预览与实验室建站',
    summary:
      '新增对话搜索与归档、腾讯会议/文档/ima 连接器、输入框 / 快捷调用技能、PDF/Office 侧边预览、云电脑全屏，以及支持创建带后端小网站的实验室 Beta。',
    category: '产品动态',
    source: 'LightVela 更新日志',
    sourceType: '2026年11月',
    url: 'https://lightvela.com/changelog#2026-11',
    observedAt: '2026-11-20',
    tags: ['LightVela', '云电脑', '连接器'],
  },
  {
    id: 'lightvela-october-updates',
    title: 'LightVela 10 月更新：上线语音通话、云电脑桌面与全通道记录',
    summary:
      '支持在对话页直接与 Agent 语音通话、浏览器查看并接管云端桌面、按通道统一查看微信/飞书/QQ/企微/钉钉记录，以及单对话切换模型与自定义模型 ID。',
    category: '产品动态',
    source: 'LightVela 更新日志',
    sourceType: '2026年10月',
    url: 'https://lightvela.com/changelog#2026-10',
    observedAt: '2026-10-31',
    tags: ['LightVela', '语音通话', '云电脑'],
  },
  {
    id: 'lighthouse-mcp-server',
    title: '腾讯云 Lighthouse MCP Server 上架开发者平台',
    summary:
      '将轻量云实例查询、监控查看与防火墙规则管理封装为标准 MCP 服务，供 AI 编程客户端直接调用。',
    category: '产品动态',
    source: '腾讯云开发者平台',
    sourceType: 'MCP 服务',
    url: 'https://developer.cloud.tencent.com/mcp/server/11473',
    observedAt: '2026-09-28',
    tags: ['MCP', 'Lighthouse'],
  },
];

export const productRecords: NewsRecord[] = [
  ...currentProductObservations,
  ...activities.items.map((item) => ({
    id: item.url,
    title: formatActivityTitle(item),
    summary: formatActivitySummary(item),
    category: '产品动态' as const,
    source: '腾讯云 Lighthouse 产品页',
    sourceType: `官网 · ${item.category}`,
    url: item.url,
    observedAt: activities.updatedAt.slice(0, 10),
    tags: ['Lighthouse', item.category],
  })),
].sort((a, b) => (b.observedAt ?? '').localeCompare(a.observedAt ?? ''));

export const newsRecords = [...productRecords, ...editorialRecords].sort(
  (a, b) =>
    (b.publishedAt ?? b.observedAt ?? '').localeCompare(
      a.publishedAt ?? a.observedAt ?? '',
    ),
);

export const personRecords = editorialRecords.filter(
  (record) => record.personFeatured,
);

export const contentUpdated = [
  activities.updatedAt.slice(0, 10),
  ...newsRecords.flatMap((record) =>
    [record.publishedAt, record.observedAt].filter(
      (date): date is string => !!date,
    ),
  ),
]
  .sort()
  .at(-1)!;

export const featuredRecord =
  editorialRecords.find(
    (record) => record.id === 'loopforge-open-source-launch',
  ) ?? editorialRecords[0];

export const sourceCount = new Set(newsRecords.map((record) => record.url))
  .size;

export const recordHref = (record: NewsRecord) =>
  record.paragraphs ? sitePath(`/news/${record.id}/`) : record.url;

export const recordDate = (record: NewsRecord) =>
  record.publishedAt ?? record.observedAt;

export const dateLabel = (record: NewsRecord) =>
  record.publishedAt ? '发布于' : '核对于';
