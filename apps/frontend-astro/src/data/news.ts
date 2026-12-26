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
    id: 'qclaw-shutdown-workbuddy-review',
    title: '腾讯 QClaw 9 个月谢幕：不是败给对手，是同门 WorkBuddy 冲破千万日活',
    summary:
      '12 月 24 日腾讯版“小龙虾”QClaw 正式停运，人人都是产品经理复盘了这 9 个月：QClaw 月活曾冲到 225.9 万，但同门 WorkBuddy 日活已破千万，资源果断收口。',
    category: '实践与观点',
    source: '人人都是产品经理',
    sourceType: '深度复盘',
    url: 'https://www.woshipm.com/ai/6517297.html',
    publishedAt: '2026-12-26',
    observedAt: latestReviewDate,
    tags: ['QClaw', 'WorkBuddy', 'OpenClaw', '腾讯'],
    highlights: [
      '3 月全量公测、9 月发公告、12 月 24 日 0 点正式停运，数据备份入口保留至 2027 年 3 月 24 日。',
      'QClaw 7 月 PC 月活做到 225.9 万排第二，但同门 WorkBuddy 三季度日活超 1000 万、收入翻 5 倍多。',
      '并非外界猜的“内部赛马互搏”，而是同一套团队收拢资源：本地办公进 WorkBuddy，云端养虾留给轻量云。',
    ],
    paragraphs: [
      '12 月 24 日零点，腾讯本地 AI 助手 QClaw（腾讯版“小龙虾”）正式停运。从今年 3 月深圳总部楼下排长队免费帮装、马化腾朋友圈转发，到 12 月底体面退场，正好走完 9 个月。',
      '12 月 26 日，人人都是产品经理发了篇很实在的复盘：QClaw 并不是没热度——上线一周注册破数百万，7 月 PC 客户端月活冲到 225.9 万；但同体系的 WorkBuddy 势头太猛，三季度财报里日活直接干破 1000 万、收入是二季度的 5 倍多，战略优先级自然全压了过去。',
      '停运收尾还算利索：订阅按比例退款、本地备份下载留到 2027 年 3 月 24 日。想用桌面办公 Agent 的去 WorkBuddy，想接着 7×24 小时云端“养 OpenClaw”的，则刚好接进了腾讯云 Lighthouse 轻量应用服务器和 LightVela。',
    ],
    context: '来源：人人都是产品经理（2026-12-26），全网科技媒体报道。',
  },
  {
    id: 'forbes-sohu-qclaw-ai-office',
    title: '福布斯 / 搜狐：QClaw 停运背后，从“全民养虾”到 AI 办公成主战场',
    summary:
      '圣诞节当天福布斯专栏（搜狐刊发）复盘 QClaw 停运，指出腾讯用 9 个月跑完从极客养虾到大众办公 Agent 的路线筛选。',
    category: '实践与观点',
    source: '福布斯（搜狐科技）',
    sourceType: '行业观察',
    url: 'https://m.sohu.com/a/1119589248_100246910',
    publishedAt: '2026-12-25',
    observedAt: latestReviewDate,
    tags: ['QClaw', 'AI 办公', 'OpenClaw'],
    highlights: [
      '3 月靠“微信远程控电脑”引爆热度，12 月 24 日关停标志着早期单点尝鲜期结束。',
      '高频 Agent 推理带来的算力成本，倒逼大厂把资源集中到留存和变现更高的核心入口。',
      '用户分流清晰：轻量办公进 WorkBuddy，重度开发者继续在云上自托管 OpenClaw。',
    ],
    paragraphs: [
      '12 月 25 日，福布斯中文专栏在搜狐科技发文评论腾讯 QClaw 正式停运，标题直指核心——《从“全民养虾”到 AI 办公成主战场》。',
      '文章拆解了这波退场背后的现实账：今年春天靠 OpenClaw 概念拉来的热度很猛，但本地客户端同质化越来越重，加上 Agent 高频推理背后的算力成本压力，大厂不可能一直同时养好几个重叠入口。',
      '把消费级桌面办公收拢给 WorkBuddy，同时让腾讯云轻量应用服务器承接云端自托管 OpenClaw 和开源 LoopForge，腾讯年底这步棋已经画得很清楚了。',
    ],
    context: '来源：福布斯 / 搜狐科技（2026-12-25）。',
  },
  {
    id: 'hunyuan-hy41-flash-opensource',
    title: '腾讯混元开源 Hy4.1 flash：提速 25%、Token 省三成，已接进 WorkBuddy',
    summary:
      '12 月 24 日腾讯混元发布并开源新一代轻量模型 Hy4.1 flash，定价维持输入 0.5 元/百万 Token，专门把前端编程、办公文档和自动操机能力拉高一截。',
    category: '产品动态',
    source: '广州日报大洋网',
    sourceType: '媒体报道',
    url: 'https://news.dayoo.com/finance/202612/24/171077_55036817.htm',
    publishedAt: '2026-12-24',
    observedAt: latestReviewDate,
    tags: ['混元 Hy4.1', '开源模型', 'WorkBuddy'],
    highlights: [
      '速度比 Hy4 flash 快 25%、Token 消耗省三成，API 价格不变（输入 0.5 元 / 输出 2 元每百万 Token）。',
      '把 WorkBuddy Harness 引入强化学习，OSWorld 2.1 自动操作电脑成功率冲到 74.9%（+6.8%）。',
      '重点加强 PPT/Word/表格处理与前端编程，跑云端 Agent 和开源工具链成本又降一档。',
    ],
    paragraphs: [
      '12 月 24 日，腾讯混元赶在年底发布并开源了新一代轻量级模型 Hy4.1 flash，距离上一版 Hy4 flash 亮相才过了一个多月。',
      '据广州日报大洋网报道，这一版主打“更快、更强、不涨价”：数千人公测下推理提速 25%、Token 省了约三成，API 价格继续停在输入 0.5 元/百万、输出 2 元/百万、缓存命中 0.02 元/百万 Token。',
      '更有意思的是训练方式——混元直接把 WorkBuddy Harness 拉进了强化学习，在 OSWorld 2.1 自动操作电脑基准上成功率冲到 74.9%，并且已经上线 WorkBuddy；对在轻量云上跑 OpenClaw、LightVela 或 LoopForge 的玩家来说，又多了一个便宜好用的国产主力模型。',
    ],
    context: '来源：广州日报大洋网（2026-12-24）。',
  },
  {
    id: 'zaobao-qclaw-shutdown',
    title:
      '联合早报关注腾讯版“龙虾”QClaw 停运：海外华文媒体也盯着这波 Agent 洗牌',
    summary:
      '新加坡《联合早报》12 月 24 日报道 QClaw 上线 9 个月正式停运，记录了国内大厂 AI 助手从年初爆火到年底整合的完整周期。',
    category: '产品动态',
    source: '联合早报',
    sourceType: '海外媒体',
    url: 'https://www.zaobao.com.sg/news/china/story20261224-10201308',
    publishedAt: '2026-12-24',
    observedAt: latestReviewDate,
    tags: ['QClaw', '联合早报', 'AI Agent'],
    highlights: [
      '海外华文主流媒体同步跟进腾讯 QClaw 12 月 24 日关停节点。',
      '明确披露 2027 年 3 月 24 日为本地数据备份导出截止日，届满后将彻底清除剩余数据。',
      '折射出 2026 年中国互联网大厂 AI Agent 战局已从试水迈向整合收网。',
    ],
    paragraphs: [
      '不止国内科技圈在聊，12 月 24 日新加坡《联合早报》也发了专门报道《上线仅九个月 腾讯版“龙虾”QClaw 正式停运》。',
      '报道梳理了 QClaw 从 3 月推出到 12 月停服的关键节点，并提醒存量用户必须在 2027 年 3 月 24 日零时前通过客户端导出本地配置和历史记录，超期后官方将清理剩余数据。',
      '从年初鹅厂楼下排长队装 OpenClaw 到年底海外媒体追踪产品收口，2026 年的“龙虾热”算是完整走过了一轮大浪淘沙。',
    ],
    context: '来源：新加坡《联合早报》（2026-12-24）。',
  },
  {
    id: 'huxiu-personal-agent-lightvela',
    title: '年底大厂个人 AI 助理混战：腾讯轻量云 LightVela 上榜虎嗅盘点',
    summary:
      '虎嗅把年底各大厂的 Personal Agent 拉出来排了一遍，腾讯这边除了微信小微和元宝小元，轻量云团队的 LightVela 也在桌上。',
    category: '产品动态',
    source: '虎嗅网',
    sourceType: '媒体报道',
    url: 'https://www.huxiu.com/article/4916328.html',
    publishedAt: '2026-12-23',
    observedAt: latestReviewDate,
    tags: ['LightVela', 'Personal Agent', '虎嗅'],
    highlights: [
      '腾讯系三路并进：微信“小微”、元宝“小元”，加上轻量云团队的 LightVela。',
      'LightVela 走的是云端常驻托管路线，直接连进微信、QQ 就能聊，不用多装一个 App。',
      '虎嗅也顺手泼了盆冷水：按 QuestMobile 12 月首周数据，整个赛道目前还是热闹大于留存。',
    ],
    paragraphs: [
      '2026 年底，字节、阿里、蚂蚁、腾讯、京东、美团、百度全挤进了 Personal Agent 赛道。虎嗅 12 月 23 日写了篇大盘点，把各家年底掏出来的个人 AI 助理摆在一张表里对比。',
      '腾讯这边的牌面挺有意思：微信里藏着“小微”，元宝团队在做“小元”，而轻量云团队的 LightVela 走的是云端常驻托管——不用自己买机器、不用折腾环境，配好之后直接接进微信、QQ 里随时差遣。',
      '不过文章也说得很实在：翻看 QuestMobile 12 月首周的活跃数据，大厂们现在大多还在抢卡位，真正让普通人每天离不开的个人助理，还得接着卷。',
    ],
    context: '来源：虎嗅网（2026-12-23）。',
  },
  {
    id: 'qclaw-migrate-to-lighthouse',
    title: 'QClaw 下线前夜，腾讯轻量云直接放出 OpenClaw 云端搬家攻略',
    summary:
      '本地客户端 QClaw 宣布退场前，轻量云干脆出了四步搬家指南，把大家的 OpenClaw 配置和记忆直接迁上云 7×24 小时接着跑。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方指南',
    url: 'https://cloud.tencent.com/developer/article/2798748',
    publishedAt: '2026-12-01',
    observedAt: latestReviewDate,
    tags: ['OpenClaw', 'QClaw', 'Lighthouse'],
    highlights: [
      '本地“养虾”最大痛点：笔记本一合盖就失联，定时任务全鸽。',
      '轻量云预置 OpenClaw 镜像，四步把本地配置和记忆搬到云端常驻。',
      '免费迁移活动 12 月 24 日已收官，但迁移步骤现在照样能抄作业。',
    ],
    paragraphs: [
      '今年圈里不少人都在电脑上装本地版 OpenClaw 尝鲜，但用两天就会发现硬伤：电脑一合盖它就睡着，定时任务跑不动，人在外面拿手机发消息更是没人搭理。',
      '12 月 1 日，腾讯轻量云趁着 QClaw 宣布下旬停运，直接甩出一篇搬家上云指南：挑个预置 OpenClaw 镜像开台轻量服务器，四步把原来的配置和记忆导进去，转头就能在云上 7×24 小时待命。',
      '虽然文章里送机器和续费的羊毛活动在 12 月 24 日截止了，但整套迁移路线很顺手，准备把本地助手搬上云的照着做就行。',
    ],
    context: '来源：腾讯云开发者社区 · 腾讯轻量云（2026-12-01）。',
  },
  {
    id: 'qqnews-loopforge-24h-repo',
    title:
      '腾讯新闻实测 LoopForge：让 AI 24 小时帮你盯仓库、修 Issue、清晨交 PR',
    summary:
      '腾讯新闻刊发 LoopForge 实战指南，拆解怎么把夜间仓库维护、Issue 排查和代码提交全部交给云端流水线自动跑。',
    category: '产品动态',
    source: '腾讯新闻',
    sourceType: '实战报道',
    url: 'https://news.qq.com/rain/a/20261130A0DS8C00',
    publishedAt: '2026-11-30',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'AI 编程', '腾讯新闻'],
    highlights: [
      '不再是人坐电脑前一行行催 AI，而是设定好定时触发与仓库规则让它全天候自转。',
      '支持在 Docker 沙箱里跑完分析、修改、单测，早上醒来直接看审查结果和 PR。',
      '不锁死单一模型，Claude Code、Codex、CodeBuddy 等主流执行器都能接。',
    ],
    paragraphs: [
      '11 月 30 日，腾讯新闻发了一篇面向开发者的 LoopForge 实战指南，主题非常直接——怎么让 AI 24 小时替你维护代码仓库。',
      '文章点破了用单机编程工具的尴尬：写代码是快了，可人得一直守在终端旁边点确认、解冲突。接进 LoopForge 之后，把任务流拆成规划、实现、评审、测试几个刚性节点，丢进云端 Docker 沙箱夜间自动跑，早上起来只需要在人工审批门里看一眼 Diff 点同意就行。',
      '这也解释了为什么 LoopForge 开源一个月就能冲上 7.2k Stars——真切解决了团队“盯 AI 干活比自己写还累”的痛点。',
    ],
    context: '来源：腾讯新闻（2026-11-30）。',
  },
  {
    id: 'lighthouse-loopforge-quickstart',
    title: '轻量云上线 LoopForge 一键镜像，开源满月直接干到 7.2k Stars',
    summary:
      '轻量云官方出了 LoopForge 一键开箱教程，省掉折腾 Docker 的麻烦；到 12 月底仓库已经冲到 7.2k Stars，连国内镜像加速都配齐了。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方教程',
    url: 'https://cloud.tencent.com/developer/article/2788300',
    publishedAt: '2026-11-19',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'Coding Agent', 'Lighthouse'],
    highlights: [
      'Lighthouse 预置镜像直接省去装 Docker 和配环境，上手就能跑通两个实战案例。',
      '把 CodeBuddy、Codex、Claude Code 塞进云端沙箱干活，关键节点等人拍板。',
      '12 月 26 日核对 GitHub 已达 7.2k Stars，v0.4.6 支持自定义国内镜像源。',
    ],
    paragraphs: [
      '11 月 19 日，腾讯轻量云发了 LoopForge 快速开始教程，直接上了 Lighthouse 预置应用镜像——不用自己啃 Docker Compose，开完机器就能照着文档跑通两个完整案例。',
      'LoopForge 干的事很实在：把团队里五花八门的编程 Agent 统一收进云端沙箱，规划、写代码、评审、测试按流程走，该自动的自动跑，合并前卡一道人工审批，省得 AI 自己放飞。',
      '开源之后热度一路涨，12 月底 GitHub 已经到 7.2k Stars；12 月 20 日发了 v0.4.6 锁死镜像摘要还加了国内镜像加速变量，12 月 25 日又紧跟着放出 loopforge-dsh 插件预发布版，更新频率嘎嘎猛。',
    ],
    context:
      '教程发布于 2026-11-19，Star 与版本数据于 2026-12-26 核对自 github.com/Tencent/LoopForge。',
  },
  {
    id: 'loopforge-open-source-launch',
    title: '腾讯轻量云开源 LoopForge：内部 20+ 业务先用上，月交付 200+ 单',
    summary:
      '一个人用 Coding Agent 挺爽，一进团队就乱套？腾讯轻量云干脆把内部跑通的云端 AI 研发平台开源了，单月自动干完 200+ 需求和日常单。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 小腾资讯君',
    sourceType: '开源首发',
    url: 'https://developer.cloud.tencent.com/article/2779233',
    publishedAt: '2026-11-09',
    observedAt: latestReviewDate,
    tags: ['LoopForge', '开源', 'AI 研发'],
    highlights: [
      '不是 PPT 玩具：开源前已经在腾讯内部 20+ 业务实战，单月自动交付 200+ 单。',
      '专治团队 AI 编程五大痛点：合盖断流、上下文各干各的、自由发挥翻车、盯场太累、老坑反复踩。',
      '需求进、MR 出，Docker 沙箱隔离跑流程，人只在关键卡点点头放行。',
    ],
    paragraphs: [
      '自己拿 Claude Code 或 Codex 写点小工具很爽，但拉进研发团队干正事很快就会发现不对劲：一个人同时盯三五个窗口就到极限了，笔记本一合盖任务全断，AI 写完还不爱跑全量测试，最后人比自己写还累。',
      '11 月 9 日，腾讯轻量云团队直接把自家的云端 AI 研发平台 LoopForge 开源了。底气来自内部实战——开源前已经在 20 多个业务跑通，一个月自动干完 200 多个需求和日常单据。',
      '整套设计把“自由 Vibe Coding”拧成了硬核流水线：云端 7×24 小时工作区 + Docker 沙箱隔离 + 刚性 SOP + 人工审批门，踩过的坑还能沉淀成后续自动检查项，属于是把 Coding Agent 真正管起来了。',
    ],
    context: '来源：腾讯云开发者社区开源首发文章（2026-11-09）。',
  },
  {
    id: 'orcaterm-rendering-optimization',
    title: 'OrcaTerm 硬核性能复盘：把终端渲染耗时直接砍掉 92%–100%',
    summary:
      '高频日志刷屏一卡一顿太闹心？腾讯云智能终端 OrcaTerm 团队公开了 Tauri 客户端调优全过程，vtebench 基准耗时狂降 92%–100%。',
    category: '实践与观点',
    source: 'OrcaTerm 官方博客',
    sourceType: '研发揭秘',
    url: 'https://orcaterm.com/blog/terminal-rendering-optimization',
    publishedAt: '2026-10-19',
    observedAt: latestReviewDate,
    tags: ['OrcaTerm', 'Tauri', '性能优化'],
    highlights: [
      '从腾讯云网页终端进化到 Tauri 桌面客户端：Rust 后端管 PTY/SSH，React + xterm.js 管渲染。',
      '拿麦当劳午高峰出餐打比方，把 PTY → IPC → 流控 → 屏幕渲染整条堵点讲透了。',
      '拿业内通用的 vtebench 实测，优化后整体渲染耗时直降 92%–100%。',
    ],
    paragraphs: [
      '连过轻量云或 CVM 网页终端的，大概率都见过 OrcaTerm。现在它不光有网页端，还出了基于 Tauri 的桌面客户端——Rust 后端负责拉 PTY/SSH 数据，React + xterm.js 负责画到屏幕上。',
      '10 月 19 日 OrcaTerm 团队发了篇很实在的研发复盘：平时敲两行命令感觉不到，可一旦遇到构建日志狂刷屏、大段输出猛滚，整条链路里哪一环堵住，终端就会发粘掉帧。',
      '团队用麦当劳午高峰出餐当例子把整条技术链路拆得明明白白，再拿 vtebench 基准一顿死磕，硬是把渲染耗时砍掉了 92%–100%，干进了终端性能第一梯队。',
    ],
    context: '来源：OrcaTerm 官方技术博客（2026-10-19）。',
  },
  {
    id: '36kr-lightvela-chinese-muse',
    title:
      '36氪深度实测 LightVela：腾讯轻量云悄悄做了个比 Muse 还早的“中国版 Muse”',
    summary:
      '36氪上手体验腾讯轻量云团队做的 LightVela，发现它比海外爆火的 Muse 推出更早，主打 7×24 云端在线、长期记忆和微信/QQ 多通道直连。',
    category: '实践与观点',
    source: '36氪',
    sourceType: '媒体实测',
    url: 'https://eu.36kr.com/zh/p/4000995103395716',
    publishedAt: '2026-09-27',
    observedAt: latestReviewDate,
    tags: ['LightVela', '36氪', 'Personal Agent'],
    highlights: [
      '36氪实测点名：LightVela 由腾讯轻量云团队打造，底层托管开源 Hermes Agent，上线比 Muse 还早。',
      '最大区别在于 7×24 云端常驻加长期记忆，不用一直开着自己电脑，模型、人设、技能都能自配。',
      '直接打通微信、QQ、飞书、企微等高频聊天软件，从极客托管平台往大众个人助理演进。',
    ],
    paragraphs: [
      'Meta 推出个人 AI 助理 Muse 在海外刷屏之后，36氪在 9 月底扒出一款国内更早落地的同类产品——腾讯轻量云团队做的 LightVela，干脆直接叫它“中国版 Muse”。',
      '实测最抓人的点在于使用习惯的改变：过去用聊天机器人都是问一句答一句、关掉网页就断篇；LightVela 相当于在云端给你养了一个 7×24 小时在线的专属 AI，带长期记忆和定时任务，还能自由挑模型和装技能。',
      '配合 10–12 月陆续补齐的云电脑桌面、语音通话、QQ 邮箱和腾讯文档连接器，轻量云这步棋算是提前押中了年底的 Personal Agent 大风口。',
    ],
    context: '来源：36氪（2026-09-27）。',
  },
  {
    id: 'workbuddy-lighthouse-ops',
    title: 'WorkBuddy 牵手轻量云：聊天就能查服务器、开端口、排故障',
    summary:
      '不想背运维命令、懒得翻十几层控制台菜单？轻量云接入 WorkBuddy 上线“轻量云专家”，授权后发句话就能帮你管机器。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方发布',
    url: 'https://cloud.tencent.com/developer/article/2727729',
    publishedAt: '2026-08-17',
    observedAt: latestReviewDate,
    tags: ['WorkBuddy', 'AI 运维', 'Lighthouse'],
    highlights: [
      'OAuth 授权后直接动嘴查实例状态，不用来回切控制台。',
      '要开端口、改防火墙规则直接说，省得每次翻半天入口。',
      '服务挂了也能先让“轻量云专家”拉状态排一遍错，对个人开发者非常友好。',
    ],
    paragraphs: [
      '用轻量服务器的绝大多数人压根不是专职运维——平时只想安安静静跑个博客、挂个小工具，最怕半夜网站打不开，或者临时想放行个端口在后台翻半天。',
      '8 月 17 日，腾讯云把 Lighthouse 和 WorkBuddy 接在了一起，做了个“轻量云专家”助手。授权之后直接像聊天一样发指令，查机器负载、改防火墙端口、排查常见报错一句话搞定。',
      '连上后面的 Lighthouse MCP Server 一起看，轻量云今年把“开箱即用”从装机一路延伸到了日常运维。',
    ],
    context: '来源：腾讯云开发者社区 · 腾讯轻量云（2026-08-17）。',
  },
  {
    id: 'lighthouse-deepseek-harness',
    title:
      '不敢让编码 Agent 碰本机？轻量云直接给 DeepSeek Harness 开了沙箱模板',
    summary:
      '高权限编码 Agent 放本机跑心里没底，轻量云直接打包好 DeepSeek Harness 模板，填上 API Key 就能在浏览器里放心开干。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方教程',
    url: 'https://cloud.tencent.com/developer/article/2726642',
    publishedAt: '2026-08-14',
    observedAt: latestReviewDate,
    tags: ['DeepSeek', 'Coding Agent', '应用模板'],
    highlights: [
      '预置模板直接带好环境和 WebUI，买完机器填个 DeepSeek Key 就能开工。',
      '全程在云端独立小机器里跑，不怕 AI 一激动把本机文件删光。',
      '玩坏了随时一键重装，试错成本几乎为零。',
    ],
    paragraphs: [
      '能自己改文件、敲终端命令的编码 Agent 确实爽，但真放自己主力机上跑，多少还是有点虚。最省心的法子就是单独丢一台轻量云里隔离着跑，出事直接重装系统。',
      '8 月 14 日轻量云上线了 DeepSeek Harness 预置应用模板，环境和 WebUI 全打包好了。开通实例后填上 DeepSeek API Key、建个工作区，打开浏览器就能直接让它写代码跑验证。',
      'OpenClaw、Hermes、DeepSeek Harness 再到 LoopForge，今年热门开源 Agent 刚出没多久，轻量云模板就跟上了。',
    ],
    context: '来源：腾讯云开发者社区 · 腾讯轻量云（2026-08-14）。',
  },
  {
    id: 'awtmt-workbuddy-revalue-tencent',
    title:
      '华尔街见闻：WorkBuddy 正在重估腾讯，腾讯系 Agent 四件套总流量破 3262 万',
    summary:
      '华尔街见闻披露数据：WorkBuddy 流量冲上 2097 万登顶，加上 CodeBuddy、QClaw、Marvis 合计 3262 万，并联合腾讯文档上线“人机双写”。',
    category: '实践与观点',
    source: '华尔街见闻',
    sourceType: '财经深读',
    url: 'https://awtmt.com/articles/3778352',
    publishedAt: '2026-07-30',
    observedAt: latestReviewDate,
    tags: ['WorkBuddy', 'CodeBuddy', '华尔街见闻'],
    highlights: [
      'WorkBuddy 单品流量达 2097 万登顶，超过第二、三名之和；腾讯系四款 Agent 合计 3262 万。',
      '7 月 30 日联合腾讯文档上线“人机双写”，支持人与 AI 在同一文档里实时共创修改。',
      '文章认为大厂已从年初 ToC 投流折返，全面押注真正能进工作流的办公级 Agent。',
    ],
    paragraphs: [
      '7 月底，华尔街见闻发了篇重磅财经报道《WorkBuddy 正在重估腾讯》，给出了当时最猛的一组行业数字：腾讯 WorkBuddy 流量达到 2097 万，排在赛道第一，把 WorkBuddy、CodeBuddy、QClaw、Marvis 四款产品加一块儿，总盘子已经做到 3262 万。',
      '同日 WorkBuddy 还和腾讯文档打通了“人机双写”协同编辑，不再是 AI 写完丢一段让你复制粘贴，而是直接在同一份文档里同步改。',
      '回头再对照 12 月底 QClaw 并入 WorkBuddy 的结局，其实 7 月底这篇报道早就埋下伏笔了。',
    ],
    context: '来源：华尔街见闻（2026-07-30）。',
  },
  {
    id: 'lighthouse-agent-console',
    title: 'Lighthouse Agent 控制台大升级：一个面板管齐你养的所有小龙虾',
    summary:
      '手里同时养了好几个云端 Agent 切来切去太费劲？新版控制台一口气补齐统一纳管、Agent 群聊、定时任务、云桌面和微信/QQ 接入。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方升级',
    url: 'https://cloud.tencent.com/developer/article/2710300',
    publishedAt: '2026-07-16',
    observedAt: latestReviewDate,
    tags: ['Lighthouse Agent', 'OpenClaw', 'Hermes'],
    highlights: [
      'OpenClaw、Hermes 等主流开源 Agent 收进一个面板，状态和用量一目了然。',
      '一口气上了五件套：Agent 群聊、定时任务、云桌面、@技能和独立模型配置。',
      '直接打通微信、QQ 和企业微信，聊天框里随时喊出来干活。',
    ],
    paragraphs: [
      '今年不少人手里都不止一只 Agent：一个看代码、一个刷消息、一个管提醒。要是每只都得单独登 SSH 改配置、对账单，光伺候它就把省下来的时间赔光了。',
      '7 月 16 日腾讯轻量云升级了 Lighthouse Agent 控制台，把所有实例上的智能体拢到一张面板里统一管。除了单配模型和权限，还能拉进同一个群聊分工协作、设好定时任务，甚至直接开云桌面盯着它操作。',
      '通道方面也够接地气——微信、QQ、企业微信直接连上，手机电脑打开就能呼叫，不用折腾一堆冷门客户端。',
    ],
    context: '来源：腾讯云开发者社区 · 腾讯轻量云（2026-07-16）。',
  },
  {
    id: 'lighthouse-cross-border-ai',
    title: '博哥上台讲干货：Lighthouse 怎么帮跨境电商把 AI 用起来',
    summary:
      '这份公开演示 PPT 封面明晃晃写着“腾讯云轻量应用服务器产品经理 袁博”，把跨境多店隔离和 AI Agent 部署拆得挺实在。',
    category: '公开分享',
    source: '发现报告',
    sourceType: '公开 PPT',
    url: 'https://www.fxbaogao.com/detail/5518348',
    publishedAt: '2026-07-07',
    tags: ['袁博', '跨境电商', 'Lighthouse'],
    personFeatured: true,
    highlights: [
      '封面亲自署名：腾讯云轻量应用服务器产品经理 袁博。',
      '直击跨境卖家两大刚需：多店独立网络防关联 + 没专职运维也要上 AI 工具。',
      '把固定套餐、海外节点、独立公网 IP 和应用镜像捏在一起，小团队也能直接上手。',
    ],
    paragraphs: [
      '做跨境电商的小团队平时最头疼两件事：一是多平台多店铺必须隔离网络防关联，二是眼馋独立站、AI 客服和自动化 Agent，但团队里压根养不起专职运维。',
      '在这份 2026 年 7 月收录的公开 PPT 里，博哥直接从业务场景开讲：固定套餐不用天天算计流量账单，海外节点配独立 IP 搞定环境隔离，再加上现成应用镜像，几分钟就能把站和 AI 工具拉起来。',
      '一边是轻量云原本就拿手的跨境出海，一边是今年最火的 AI Agent 托管，博哥这场分享把两条线接得非常顺。',
    ],
    context: '来源：发现报告公开演示资料（2026-07-07），完整 PPT 见原站。',
  },
  {
    id: 'ithome-tencent-agent-suite',
    title: 'IT之家：汤道生与姚顺雨同台对话，腾讯云首发“效率智能体工具集”',
    summary:
      'IT之家报道腾讯云首发覆盖 20+ 场景的效率智能体工具集，同步推出 WorkBuddy 企业版与 ClawPro，汤道生和姚顺雨同台谈模型与场景 Co-Design。',
    category: '产品动态',
    source: 'IT之家',
    sourceType: '科技媒体',
    url: 'https://www.ithome.com/0/960/401.htm',
    publishedAt: '2026-06-05',
    observedAt: latestReviewDate,
    tags: ['腾讯云', 'IT之家', '姚顺雨', 'Agent'],
    highlights: [
      '个人侧升级 QClaw、WorkBuddy、元宝、ima、腾讯文档；企业侧发布 WorkBuddy 企业版与 ClawPro。',
      '汤道生与腾讯 AI 首席科学家姚顺雨首次同台解读模型与产品深度 Co-Design。',
      '姚顺雨提出 AI 下半场核心在 Foundation、Product、Frontier 均衡三角，环境与行动协同更关键。',
    ],
    paragraphs: [
      '6 月 5 日，IT之家报道腾讯云正式首发“效率智能体工具集”，把个人和企业两条线 20 多个高频办公场景串成了一整套 AI 工具矩阵，包括 WorkBuddy 企业版、ClawPro 和腾讯云智能体开发平台（ADP）。',
      '当天最受关注的是汤道生和腾讯 AI 首席科学家姚顺雨的同台对话。两人的核心意思很一致：不能光闭门刷单模型跑分，必须把大模型和真实业务场景揉在一起做 Co-Design。',
      '往后半年里，混元 Hy4.1 flash 拉着 WorkBuddy Harness 做强化学习、轻量云把 OpenClaw 和 LoopForge 越做越顺手，其实走的都是这条路。',
    ],
    context: '来源：IT之家（2026-06-05）。',
  },
  {
    id: 'enterprise-cloud-architecture',
    title: '中小企业上云怎么不翻车？博哥提出的架构重构方案拆解',
    summary:
      '腾讯云开发者社区文章记录了袁博提出的企业上云与安全管理架构，重点讲分步迁移和跨 VPC 资产统一纳管，偏落地不画大饼。',
    category: '实践与观点',
    source: '腾讯云开发者社区',
    sourceType: '实战文章',
    url: 'https://cloud.tencent.com/developer/article/2679014',
    publishedAt: '2026-05-31',
    tags: ['袁博', '企业上云', '跨 VPC'],
    personFeatured: true,
    highlights: [
      '原文明确点名：这套企业上云与安全管理架构由袁博提出。',
      '专门治中小企业最容易踩的两道坑：业务迁移先后顺序乱、跨 VPC 资产管不过来。',
      '同日社区另一篇上云实战（article/2679032）也提到了博哥 10 年+ 云计算一线履历。',
    ],
    paragraphs: [
      '不少中小企业的 IT 系统都是慢慢长出来的：官网挂在这台、内部后台在另一个网段、数据库散在角落里，真要整体搬上云，既怕一动就断业务，又怕安全口子越开越大。',
      '5 月底腾讯云开发者社区一篇公开实战文章，拆解了由袁博提出的企业信息化系统上云与安全管理架构：先排清业务迁移次序，再把散在多个 VPC 里的资产收拢统一纳管，同时把零信任接入和安全基线补齐。',
      '通篇不讲虚头巴脑的概念，做小微企业上云改造的拿来当检查清单挺合适。',
    ],
    context: '来源：腾讯云开发者社区公开实战文章（2026-05-31）。',
  },
  {
    id: 'token-and-daa',
    title: '“百虾混战”看啥指标？博哥受访一句话点透：DAA 和 Token 得合着看',
    summary:
      '上半年各家狂卷智能体装机量，博哥接受华夏时报采访时给出很清醒的尺子：DAA 看铺得有多广，Token 消耗看用得有多深。',
    category: '实践与观点',
    source: '华夏时报（东方财富转载）',
    sourceType: '媒体专访',
    url: 'https://wap.eastmoney.com/a/202605163739376785.html',
    publishedAt: '2026-05-16',
    tags: ['袁博', 'OPC', 'Token', 'DAA'],
    personFeatured: true,
    highlights: [
      '华夏时报报道里，袁博以资深 OPC 专家身份受访点评智能体生态。',
      'DAA 看使用广度（多少人在用），Token 消耗看使用强度（是不是真拿来干活）。',
      '两个数放一起看，一眼分出是“尝鲜打卡”还是“真刚需”。',
    ],
    paragraphs: [
      '2026 年上半年国内掀起一波“百虾混战”，各家都在押注个人智能体和超级个体（OPC），隔三差五就晒一波尝鲜注册数。',
      '5 月 16 日华夏时报的行业报道里，博哥说得特别实在：看智能体生态健不健康，光盯着单一数字没用——DAA 体现使用广度，Token 消耗体现使用强度，两个指标合起来看，才能分清大家是图新鲜点两下，还是每天真拿它干重活。',
      '不愧是一线管云服务器和算力消耗的产品经理，年底再回头看这句话依然戳中要害。',
    ],
    context: '来源：华夏时报 / 东方财富转载报道（2026-05-16）。',
  },
  {
    id: 'tencent-hq-openclaw-lighthouse',
    title: '鹅厂门口排起千人长队！腾讯轻量云工程师楼下摆摊免费装 OpenClaw',
    summary:
      '3 月 6 日腾讯深圳总部北广场直接摆摊免费装 OpenClaw，从小孩到长辈全来了，Lighthouse 当日部署量直接冲破历史最高峰。',
    category: '产品动态',
    source: '凤凰网科技（快科技）',
    sourceType: '现场报道',
    url: 'https://tech.ifeng.com/c/8rH2FgptlNE',
    publishedAt: '2026-03-06',
    observedAt: latestReviewDate,
    tags: ['OpenClaw', 'Lighthouse', '名场面'],
    highlights: [
      '2026 年 3 月 6 日深圳腾讯大厦北广场名场面：千人排队免费“养小龙虾”。',
      '腾讯云 Lighthouse 工程师现场手把手部署、配模型、连微信和企微。',
      '国内首个上线 OpenClaw 模板的云平台，当日部署规模直接刷新产品发布以来纪录。',
    ],
    paragraphs: [
      '2026 年开春 OpenClaw 彻底出圈，但本地装环境把一大波普通人拦在门外，网上甚至冒出几百块一次的付费代装生意。',
      '3 月 6 日腾讯直接放大招，在深圳腾讯大厦北广场支起摊子免费帮人装 OpenClaw。现场由腾讯云 Lighthouse 工程师一站式包办安装、配大模型、打通微信和企业微信，短短几小时就落地了几百台云上实例，连帮孩子排队的家长都来了。',
      '作为国内头一家上线 OpenClaw 预置模板的云平台，腾讯轻量云当天部署规模直接干到产品发布以来的最高峰值——2026 年一整年轻量云狂卷 AI Agent，就是从这天彻底起势的。',
    ],
    context: '来源：凤凰网科技 / 快科技报道（2026-03-06）。',
  },
  {
    id: 'tencent-cloud-lecturer',
    title: '腾讯云官方学习中心里的博哥：2013 入职，十余年老云人',
    summary:
      '腾讯云开发者学习中心官方讲师页写着博哥的起点：2013 年加入腾讯云，十余年深耕云计算产品，现主攻 Lighthouse，也是腾讯云认证讲师。',
    category: '人物资料',
    source: '腾讯云开发者学习中心',
    sourceType: '官网讲师页',
    url: 'https://cloud.tencent.cn/developer/learning',
    observedAt: '2026-08-18',
    tags: ['袁博', '腾讯云认证讲师'],
    personFeatured: true,
    highlights: [
      '2013 年加入腾讯云——这就是“博退休 2028 十五年倒计时”的年份出处。',
      '十余年一直在云计算产品服务与策划一线。',
      '现任腾讯云 Lighthouse 产品经理、腾讯云认证讲师。',
    ],
    paragraphs: [
      '想快速搞明白博Fans 天天挂在嘴边的“博哥”是谁，腾讯云开发者学习中心的官方讲师页最直接：2013 年加入腾讯云，十余年一直在做云计算产品服务与策划，现在聚焦轻量应用服务器（Lighthouse），同时还是腾讯云认证讲师。',
      '对了，站里那个“2028.07.06 袁博退休倒计时”，就是大伙按 2013 年入职往后数 15 年算出来的民间约定。',
    ],
    context: '来源：腾讯云开发者学习中心官方页面。',
  },
  {
    id: 'lighthouse-speaker-profile',
    title: '腾讯云沙龙讲师库里的博哥：轻量云高级产品经理',
    summary:
      '腾讯云开发者社区沙龙讲师库记录了博哥作为轻量云高级产品经理的履历，管产品、做运营，也常上台分享企业上云实战。',
    category: '人物资料',
    source: '腾讯云开发者社区',
    sourceType: '沙龙讲师库',
    url: 'https://cloud.tencent.com/developer/salon/speakers?initial=Y&page=1',
    observedAt: '2026-08-18',
    tags: ['袁博', '沙龙讲师', '轻量云'],
    personFeatured: true,
    highlights: [
      '沙龙讲师库里头衔写的是：轻量云高级产品经理。',
      '既负责轻量应用服务器的产品策划和运营，也经常下场讲企业上云。',
      '两份官网页面不同时期头衔略有差别，这里按原样各留一份。',
    ],
    paragraphs: [
      '在腾讯云开发者社区的沙龙讲师名录里，博哥挂的头衔是“轻量云高级产品经理”，简介写着负责轻量应用服务器的产品策划、运营，以及企业上云实践分享。',
      '既盯产品路线又上台讲干货，台下还被朋友做成小游戏和桌宠，确实挺有意思。',
    ],
    context: '来源：腾讯云开发者社区沙龙讲师库官方条目。',
  },
];

function formatActivityTitle(item: (typeof activities.items)[number]) {
  if (item.title.startsWith('云端托管个人 AI Agent')) {
    return new URL(item.url).hostname === 'lightvela.com'
      ? 'LightVela：免折腾云端养个人 AI Agent'
      : '云端托管个人 AI Agent';
  }
  const deployment = item.title.match(/^云端一键部署\s+(OpenClaw|Hermes)/);
  if (deployment) return `${deployment[1]} 云端一键部署`;
  return item.summary || item.title;
}

function formatActivitySummary(item: (typeof activities.items)[number]) {
  if (item.url.includes('orcaterm.com')) {
    return '腾讯云 AI 智能终端客户端开放公测，说人话生成命令加排障，桌面端、网页端和小程序全都能连。';
  }
  if (item.url.includes('lightvela.com')) {
    return '腾讯轻量云做的免运维 Agent 托管平台，不用自己买服务器，选好模型和工具直接 7×24 小时在云上跑。';
  }
  return item.summary || item.title;
}

const currentProductObservations: NewsRecord[] = [
  {
    id: 'loopforge-github-releases',
    title: 'LoopForge 冲上 7.2k Stars：v0.4.6 支持国内镜像，dsh 插件发预发布版',
    summary:
      'v0.4.6（12-20）锁死镜像摘要并支持 MIRROR 环境变量国内加速拉取；12-25 紧跟着放出 loopforge-dsh 0.0.1-rc.3。',
    category: '产品动态',
    source: 'GitHub · Tencent/LoopForge',
    sourceType: '开源仓库',
    url: 'https://github.com/Tencent/LoopForge/releases',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'GitHub', '开源'],
  },
  {
    id: 'lightvela-december-updates',
    title: 'LightVela 12 月上新：应用连接器接入 QQ 邮箱',
    summary:
      '在应用连接器授权 QQ 邮箱后，云端 Bot 直接帮你搜和读收件箱邮件，不用再手动复制转发。',
    category: '产品动态',
    source: 'LightVela 更新日志',
    sourceType: '2026年12月',
    url: 'https://lightvela.com/changelog',
    observedAt: latestReviewDate,
    tags: ['LightVela', 'QQ 邮箱', '连接器'],
  },
  {
    id: 'lightvela-november-updates',
    title: 'LightVela 11 月大更：腾讯全家桶连接器、侧边预览和实验室建站',
    summary:
      '一口气上了对话搜索归档、腾讯会议/文档/ima 连接器、输入框 / 调技能、PDF/Office 侧边预览、云电脑全屏，还能在实验室直接建带后端的小网站。',
    category: '产品动态',
    source: 'LightVela 更新日志',
    sourceType: '2026年11月',
    url: 'https://lightvela.com/changelog#2026-11',
    observedAt: '2026-11-20',
    tags: ['LightVela', '云电脑', '连接器'],
  },
  {
    id: 'lightvela-october-updates',
    title: 'LightVela 10 月更新：能打语音电话、看云电脑桌面、查全通道聊天记录',
    summary:
      '支持对话页直接语音通话、浏览器接管 Agent 云电脑、统一翻看微信/飞书/QQ/企微/钉钉记录，还能按对话切模型和填自定义模型 ID。',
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
      '把轻量云查实例、看监控、改防火墙全包成标准 MCP 工具，接进你的 AI 编程助手就能直接动嘴运维。',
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

// Automatically lead with the freshest dated curated story so the front page never goes stale.
export const featuredRecord =
  [...editorialRecords].sort((a, b) =>
    (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''),
  )[0] ?? editorialRecords[0];

export const sourceCount = new Set(newsRecords.map((record) => record.url))
  .size;

export const recordHref = (record: NewsRecord) =>
  record.paragraphs ? sitePath(`/news/${record.id}/`) : record.url;

export const recordDate = (record: NewsRecord) =>
  record.publishedAt ?? record.observedAt;

export const dateLabel = (record: NewsRecord) =>
  record.publishedAt ? '发布于' : '核对于';
