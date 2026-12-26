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
    id: 'qclaw-migrate-to-lighthouse',
    title: 'QClaw 停运之后：腾讯轻量云接过“云端养虾”接力棒',
    summary:
      '随着本地助手 QClaw 于 12 月下旬退场，腾讯轻量云推出专门的搬家指南，帮用户把 OpenClaw 搬上云端 7×24 小时继续跑。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方指南',
    url: 'https://cloud.tencent.com/developer/article/2798748',
    publishedAt: '2026-12-01',
    observedAt: latestReviewDate,
    tags: ['OpenClaw', 'QClaw', 'Lighthouse', 'AI Agent'],
    highlights: [
      '解决本地电脑一合盖、一断网，个人 AI 助手就失联的老问题。',
      '轻量云推出 OpenClaw 专属迁移路线，四步把本地数据和配置搬上云端。',
      '12 月 24 日活动虽已收官，但 OpenClaw 云端托管依然是轻量云的核心场景。',
    ],
    paragraphs: [
      '今年圈子里流行“养虾”（部署 OpenClaw 这类常驻型个人 AI 助手），不少人最先是在自己电脑上装本地客户端尝鲜。但真用起来很快就会撞墙：笔记本一合盖它就睡着，定时任务跑不了，手机上发消息也没人回。',
      '12 月初，腾讯轻量云针对即将停运的 QClaw 用户专门发了一篇《搬家上云指南》，直接给出一套四步迁移方案：用预置好的 OpenClaw 应用镜像开一台 2 核 4G 轻量服务器，把原本的配置和记忆搬过去，让 Agent 在云上 7×24 小时在线。',
      '虽然指南里配套的免费迁移活动在 12 月 24 日截止了，但这套“本地尝鲜 → 轻量云常驻”的思路很清楚地说明了 Lighthouse 现在的定位：帮普通开发者和折腾党，用最省事的套餐把个人智能体真正养起来。',
    ],
    context:
      '整理自腾讯轻量云 2026 年 12 月 1 日官方文章。本文聚焦轻量云产品演进，不代表袁博个人对相关产品的单独表态。',
  },
  {
    id: 'lighthouse-loopforge-quickstart',
    title: 'LoopForge 开源满月直奔 7100 Star：把编程 Agent 管成团队流水线',
    summary:
      '腾讯轻量云团队开源的 LoopForge 迭代到 v0.4.6，支持把 CodeBuddy、Codex、Claude Code 接进云端 Docker 沙箱和人工审批门。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方教程',
    url: 'https://cloud.tencent.com/developer/article/2788300',
    publishedAt: '2026-11-19',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'Coding Agent', '开源', 'Lighthouse'],
    highlights: [
      'GitHub 开源仓库已突破 7,100 Stars，12 月 20 日刚发布 v0.4.6 版本。',
      '解决单兵 AI 编程“电脑合盖断流、多人协作乱套、没人把关”三大痛点。',
      'Lighthouse 提供预置镜像，免装 Docker，开箱就能跑通完整交付 SOP。',
    ],
    paragraphs: [
      '自己一个人用 Claude Code 或 Codex 写代码很爽，但一旦拉进团队干正事，麻烦就来了：代码跑在各自笔记本里，上下文互相不通，Agent 改完代码谁来验收？腾讯轻量云团队把自己在 SkillHub 趟出来的研发工作流直接开源，做成了 LoopForge。',
      '简单说，LoopForge 是给编程 Agent 搭的云端工位。它把需求拆分、写代码、跑测试和人工拍板串成标准流水线（SOP），让 CodeBuddy、Codex、Claude Code 这些执行器在隔离的 Docker 沙箱里干活，该自动的自动跑，关键节点卡住等人点头再放行。',
      '11 月 19 日轻量云官方出了开箱教程，用 Lighthouse 应用镜像省掉了折腾环境的时间；到 12 月底，项目在 GitHub 上已经冲过 7,100 Star 并更新到 v0.4.6，连国内镜像加速和浏览器 sidecar 都配齐了。',
    ],
    context:
      '教程发布于 2026-11-19，仓库版本与 Star 数于 2026-12-26 核对自 github.com/Tencent/LoopForge。属腾讯轻量云团队开源动态。',
  },
  {
    id: 'workbuddy-lighthouse-ops',
    title: 'WorkBuddy × 轻量云：一句话查实例、改防火墙、排故障',
    summary:
      '轻量云接入 WorkBuddy 推出“轻量云专家”运维助手，不用记命令、不用翻十几个控制台菜单，聊天就能管服务器。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方发布',
    url: 'https://cloud.tencent.com/developer/article/2727729',
    publishedAt: '2026-08-17',
    observedAt: latestReviewDate,
    tags: ['WorkBuddy', 'AI 运维', 'Lighthouse'],
    highlights: [
      '授权后直接用自然语言查服务器状态、配安全组和防火墙端口。',
      '服务器挂了不用硬啃日志，可以让轻量云专家先帮你做一轮定位排查。',
      '和 Lighthouse MCP Server 形成呼应，把云运维彻底往对话式体验推。',
    ],
    paragraphs: [
      '用轻量服务器的人，绝大多数不是专职运维——平时就想顺顺当当跑个博客、挂个小工具，最怕半夜网站打不开，或者想开个端口在控制台里翻半天找不到入口。',
      '8 月份腾讯云把 Lighthouse 和 WorkBuddy 接在了一起，做了个“轻量云专家”AI 运维助手。完成 OAuth 授权后，直接发一句人话就能查名下实例信息、改防火墙规则，遇到常见故障也能让它帮忙拉状态、找原因。',
      '这类联动把“开箱即用”从装机第一步延伸到了日常维护，对于只想写业务代码、不想背运维命令的个人开发者来说非常实在。',
    ],
    context:
      '整理自腾讯轻量云 2026-08-17 官方文章，原文活动期限已过，产品能力与接入方式请以当前控制台说明为准。',
  },
  {
    id: 'lighthouse-deepseek-harness',
    title: '把 DeepSeek Harness 搬上轻量云：隔离沙箱里跑开源编码智能体',
    summary:
      '不想让高权限编码 Agent 直接碰本机文件？轻量云上线 DeepSeek Harness 预置模板，配个 Key 就能从浏览器开干。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方教程',
    url: 'https://cloud.tencent.com/developer/article/2726642',
    publishedAt: '2026-08-14',
    observedAt: latestReviewDate,
    tags: ['DeepSeek', 'Coding Agent', '应用模板'],
    highlights: [
      '预置应用模板省去手动装依赖，开实例后填上 DeepSeek API Key 即可启动。',
      '带安全 WebUI 入口，随时从浏览器创建工作区、跑起首个编码会话。',
      '云端隔离环境跑 Agent，既不怕误删本机资料，也方便随时重装。',
    ],
    paragraphs: [
      '能读写文件、执行终端命令的编码 Agent 确实好用，但直接放本机跑总让人心里打鼓。最省心的办法，还是给它单独划一台云上小机器，干活互不打扰，玩坏了直接重装系统。',
      '腾讯轻量云在 8 月中旬上线了 DeepSeek Harness 应用模板，把运行环境和 WebUI 全部打好包。买完机器后只需要填好 DeepSeek API 密钥、建好工作区，就能在浏览器里直接让它写代码和跑验证。',
      '从 OpenClaw、Hermes 到 DeepSeek Harness、LoopForge，轻量云今年明显在抢一个很清晰的位置：做开源 AI Agent 的默认云端托管地。',
    ],
    context:
      '整理自腾讯轻量云 2026-08-14 实战教程，具体镜像版本和配置步骤请看原文。',
  },
  {
    id: 'lighthouse-agent-console',
    title: 'Lighthouse Agent 焕新：一个控制台管好你的所有智能体',
    summary:
      '轻量云把多个 AI Agent 的管理收拢进统一控制台，一口气补齐了群聊协作、定时任务、云桌面、独立配置和 @技能五大玩法。',
    category: '产品动态',
    source: '腾讯云开发者社区 · 腾讯轻量云',
    sourceType: '官方升级公告',
    url: 'https://cloud.tencent.com/developer/article/2710300',
    publishedAt: '2026-07-16',
    observedAt: latestReviewDate,
    tags: ['Lighthouse Agent', 'OpenClaw', 'Hermes', '云桌面'],
    highlights: [
      '统一纳管 OpenClaw、Hermes 等多款主流开源智能体，不用来回切窗口。',
      '新增 Agent 群聊、定时任务、云桌面可视化操作、@技能与独立模型配置。',
      '支持接进微信、QQ 和企业微信，让云端助手直接出现在日常聊天框里。',
    ],
    paragraphs: [
      '今年很多人手里不止养了一个 Agent：一个盯代码、一个刷资讯、一个管日程。如果每个都要单独登 SSH 改配置、查 Token 账单，折腾成本很快就会超过它省下的时间。',
      '7 月份腾讯轻量云推出全新的 Lighthouse Agent 控制台，专门治“多 Agent 难管”的毛病。所有实例上的智能体集中在一个面板里看状态、切模型、控用量，还能拉进同一个群聊分工干活、定好闹钟定时跑任务，甚至直接打开云桌面看它操作屏幕。',
      '更接地气的是通道接入——直接打通微信、QQ 和企业微信，不用翻墙也不用装一堆冷门客户端，在最顺手的聊天软件里就能随时呼叫自己的云端助手。',
    ],
    context:
      '整理自腾讯轻量云 2026-07-16 官方升级介绍，功能随版本持续演进，细节以腾讯云控制台为准。',
  },
  {
    id: 'lighthouse-cross-border-ai',
    title: '袁博公开分享：Lighthouse 如何帮跨境电商用上 AI',
    summary:
      '面对跨境电商出海和 AI Agent 部署热潮，博哥在一份公开演示资料里拆解了轻量应用服务器在多店隔离与 AI 提效上的落地思路。',
    category: '公开分享',
    source: '发现报告',
    sourceType: '公开演示资料',
    url: 'https://www.fxbaogao.com/detail/5518348',
    publishedAt: '2026-07-07',
    tags: ['袁博', '跨境电商', 'Lighthouse', 'AI Agent'],
    personFeatured: true,
    highlights: [
      '封面明确署名：腾讯云轻量应用服务器产品经理 袁博。',
      '切中跨境卖家两大刚需：多店铺环境隔离防关联、零运维快速上 AI 工具。',
      '把固定套餐、独立公网 IP 和应用镜像打包，让中小团队也能轻松上手。',
    ],
    paragraphs: [
      '跨境电商团队平时最头疼两件事：一是多平台、多店铺要隔离网络环境防关联，二是想搭独立站、接 AI 客服和自动化 Agent，但团队里压根没有专职运维。',
      '在这份 2026 年 7 月收录的公开演讲资料里，博哥以腾讯云轻量应用服务器产品经理身份，直接从业务场景切入，讲清楚了 Lighthouse 为什么顺手——固定套餐省得算账、全球地域节点配合独立 IP 隔离环境，再加上现成的应用镜像，几分钟就能把站点和 AI Agent 跑起来。',
      '这也是今年能看到博哥把“传统轻量云出海场景”和“新一波 AI Agent 托管需求”串到一起讲得最直白的一份公开材料。',
    ],
    context:
      '来源为发现报告收录的公开演讲资料页，可核对分享主题与职务署名，完整 PPT 内容请前往原站查看。',
  },
  {
    id: 'enterprise-cloud-architecture',
    title: '企业信息化系统怎么上云？袁博提出的架构重构思路拆解',
    summary:
      '一篇腾讯云开发者社区实战文章记录了博哥提出的企业上云与安全管理架构，重点聊了上云路线规划和跨 VPC 资产统一纳管。',
    category: '实践与观点',
    source: '腾讯云开发者社区',
    sourceType: '公开实践文章',
    url: 'https://cloud.tencent.com/developer/article/2679014',
    publishedAt: '2026-05-31',
    tags: ['袁博', '企业上云', '跨 VPC', '安全架构'],
    personFeatured: true,
    highlights: [
      '原文明确注明：企业信息化系统上云与安全管理架构由袁博提出。',
      '聚焦中小企业最容易踩坑的两步：分阶段上云路径 + 跨 VPC 资产统一管起来。',
      '思路偏务实落地，兼顾交付速度和云上安全基线，不是纸上谈兵。',
    ],
    paragraphs: [
      '很多中小企业的 IT 系统是慢慢长出来的：官网在一台机器上、内部管理系统在另一个网段、数据库散在角落里，一旦准备整体上云，既怕迁断业务，又怕安全口子越开越大。',
      '2026 年 5 月底腾讯云开发者社区的一篇公开实践文章，专门拆解了一套由袁博提出的企业信息化系统上云与安全管理架构——先理顺业务迁移的先后顺序，再把分散在不同 VPC 里的云上 IT 资产统一纳管，把权限、网络边界和日常运维收拢到一条清晰链路里。',
      '如果你正好在做小微企业上云改造，这篇原文里的分层思路和避坑点很值得拿来当参考清单。',
    ],
    context:
      '基于腾讯云开发者社区公开实践文章整理，保留原文对方案贡献者的署名，部署细节请以原文为准。',
  },
  {
    id: 'token-and-daa',
    title: '“百虾混战”聊到点子上：袁博说看智能体生态要同时盯 Token 和 DAA',
    summary:
      '面对今年火热的 OPC 与智能体赛道，博哥在媒体采访里给出一个很清醒的判断：别只看注册数，使用广度（DAA）和使用强度（Token）要合着看。',
    category: '实践与观点',
    source: '华夏时报（东方财富转载）',
    sourceType: '行业报道专访',
    url: 'https://wap.eastmoney.com/a/202605163739376785.html',
    publishedAt: '2026-05-16',
    tags: ['袁博', 'OPC', 'Token', 'DAA', '行业观点'],
    personFeatured: true,
    highlights: [
      '华夏时报报道中，袁博以资深 OPC 专家身份接受采访谈智能体生态。',
      'DAA（日活智能体/使用广度）看有多少人在用，Token 消耗看用得有多深。',
      '两个指标放在一起交叉看，才能分辨是“一阵风尝鲜”还是“真正在干活”。',
    ],
    paragraphs: [
      '2026 年上半年国内掀起一波“百虾混战”，各家都在押注个人智能体和超级个体（OPC）生态，市面上动辄晒出各种尝鲜数据和装机量。',
      '在华夏时报 5 月 16 日的行业报道中，袁博泼了一盆很务实的冷水也给了一把尺子：判断一个智能体生态到底健不健康，不能只看单一指标——DAA 体现的是使用广度，说明铺开了多少真实场景；Token 体现的是使用强度，说明用户是不是真的每天拿它干重活。',
      '把“铺得开”和“用得深”合起来看，很符合一线云产品经理看留存和真实算力消耗的直觉，放到年底回头看依然不过时。',
    ],
    context:
      '摘自华夏时报公开发表并由东方财富转载的行业报道，受访称谓按原文保留，完整语境见报道链接。',
  },
  {
    id: 'tencent-cloud-lecturer',
    title: '从 2013 年到 Lighthouse：腾讯云官方学习中心里的袁博档案',
    summary:
      '腾讯云开发者学习中心官方讲师页写明了博哥的来时路：2013 年加入腾讯云，十余年深耕云计算产品服务与策划，现聚焦 Lighthouse。',
    category: '人物资料',
    source: '腾讯云开发者学习中心',
    sourceType: '官方讲师页',
    url: 'https://cloud.tencent.cn/developer/learning',
    observedAt: '2026-08-18',
    tags: ['袁博', '腾讯云认证讲师', '人物档案'],
    personFeatured: true,
    highlights: [
      '2013 年加入腾讯云——这也是博Fans“15 年退休倒计时（2028）”的由来。',
      '长期负责云计算产品服务与策划，并担任腾讯云认证讲师。',
      '目前重心聚焦腾讯云轻量应用服务器（Lighthouse）产品策划。',
    ],
    paragraphs: [
      '如果你第一次逛到这个小站、好奇大家嘴里的“博哥”到底是谁，腾讯云开发者学习中心的官方讲师页是最靠谱的一手起点。',
      '档案写得很简洁：袁博 2013 年加入腾讯云，一直在做云计算产品服务与策划，如今聚焦 Lighthouse 轻量应用服务器，同时也是腾讯云认证讲师，常年在训练营和公开课里帮中小企业与开发者讲上云实践。',
      '顺带一提，博Fans 站里那个“2028 年 7 月 6 日退休倒计时”，灵感正是朋友们按 2013 年入职往后数 15 年算出来的一个好玩约定。',
    ],
    context:
      '源自腾讯云开发者学习中心公开页面；原页未标发布时间，日期为本站核对日期。',
  },
  {
    id: 'lighthouse-speaker-profile',
    title: '腾讯云沙龙讲师档案：轻量应用服务器的产品与运营一线',
    summary:
      '腾讯云开发者社区沙龙讲师库记录了袁博作为轻量云高级产品经理的公开履历，涵盖产品规划、运营实践与企业上云分享。',
    category: '人物资料',
    source: '腾讯云开发者社区',
    sourceType: '官方沙龙讲师库',
    url: 'https://cloud.tencent.com/developer/salon/speakers?initial=Y&page=1',
    observedAt: '2026-08-18',
    tags: ['袁博', '沙龙讲师', '轻量云'],
    personFeatured: true,
    highlights: [
      '官方沙龙讲师库署名：轻量云高级产品经理。',
      '负责轻量应用服务器产品经理及运营工作，同时输出企业上云经验。',
      '不同时期官方页面的职务表述略有差异，本站按原文分别留档。',
    ],
    paragraphs: [
      '在腾讯云开发者社区的沙龙讲师名录里，袁博以“轻量云高级产品经理”的身份入驻，简介重点提到了轻量应用服务器的产品与运营工作，以及面向企业用户的上云经验。',
      '结合学习中心讲师页和今年几场公开分享来看，博哥一直待在离开发者和中小企业最近的一线：既管产品路线，也亲自上台讲架构、聊真实痛点。',
      '本站会把所有涉及博哥的官方档案和公开演讲都收进人物页，方便新老朋友一键翻阅。',
    ],
    context:
      '源自腾讯云开发者社区沙龙讲师库公开条目，日期为本站核对日期；最新职务与行程请以官方页面为准。',
  },
];

function formatActivityTitle(item: (typeof activities.items)[number]) {
  if (item.title.startsWith('云端托管个人 AI Agent')) {
    return new URL(item.url).hostname === 'lightvela.com'
      ? 'LightVela：零配置云端托管个人 AI Agent'
      : '云端托管个人 AI Agent';
  }
  const deployment = item.title.match(/^云端一键部署\s+(OpenClaw|Hermes)/);
  if (deployment) return `${deployment[1]} 云端一键部署`;
  return item.summary || item.title;
}

function formatActivitySummary(item: (typeof activities.items)[number]) {
  if (item.url.includes('orcaterm.com')) {
    return '腾讯云 AI 智能终端客户端开放公测：说人话自动生成 Shell 命令、直接排障，桌面端/Web/小程序多端通连轻量云。';
  }
  if (item.url.includes('lightvela.com')) {
    return '腾讯轻量云团队做的零运维个人 Agent 托管平台：不用买机器、不用折腾环境，选好模型和人设就能 7×24 小时在云上跑。';
  }
  return item.summary || item.title;
}

const currentProductObservations: NewsRecord[] = [
  {
    id: 'lightvela-december-updates',
    title: 'LightVela 12 月上新：应用连接器接入 QQ 邮箱',
    summary:
      '在应用连接器里授权 QQ 邮箱后，云端 Bot 就能直接帮你翻找和阅读收件箱邮件，不用再手动复制粘贴。',
    category: '产品动态',
    source: 'LightVela 官方更新日志',
    sourceType: '官网日志 · 2026年12月',
    url: 'https://lightvela.com/changelog',
    observedAt: latestReviewDate,
    tags: ['LightVela', 'QQ 邮箱', '应用连接器'],
  },
  {
    id: 'loopforge-github-v046',
    title: 'LoopForge v0.4.6 发布：GitHub 突破 7100 Stars',
    summary:
      '腾讯开源的多 Agent 研发交付平台更新至 v0.4.6，固定了平台镜像和浏览器 sidecar 版本，并支持自定义国内镜像加速拉取。',
    category: '产品动态',
    source: 'GitHub · Tencent/LoopForge',
    sourceType: '开源仓库 · Release',
    url: 'https://github.com/Tencent/LoopForge',
    observedAt: latestReviewDate,
    tags: ['LoopForge', 'GitHub', '开源'],
  },
  {
    id: 'lightvela-november-updates',
    title: 'LightVela 11 月大更：腾讯全家桶连接器 + 侧边预览 + 云电脑全屏',
    summary:
      '一口气补齐对话搜索与归档、腾讯会议/腾讯文档/ima 连接器、输入框 / 快捷调用技能、PDF/Office 侧边预览，以及能做带后端小网站的实验室工作台。',
    category: '产品动态',
    source: 'LightVela 官方更新日志',
    sourceType: '官网日志 · 2026年11月',
    url: 'https://lightvela.com/changelog#2026-11',
    observedAt: '2026-11-20',
    tags: ['LightVela', '云电脑', '工作台'],
  },
  {
    id: 'lighthouse-mcp-server',
    title: '腾讯云 Lighthouse MCP Server 上架开发者目录',
    summary:
      '把轻量云能力包装成标准 MCP 工具，接进你的 AI 编程助手后，直接动嘴就能查实例、拉监控、改防火墙规则。',
    category: '产品动态',
    source: '腾讯云开发者平台',
    sourceType: '官方 MCP 目录',
    url: 'https://developer.cloud.tencent.com/mcp/server/11473',
    observedAt: '2026-09-28',
    tags: ['MCP', 'Lighthouse', '开发者工具'],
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
    sourceType: `官网动态 · ${item.category}`,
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
    (record) => record.id === 'lighthouse-loopforge-quickstart',
  ) ?? editorialRecords[0];

export const sourceCount = new Set(newsRecords.map((record) => record.url))
  .size;

export const recordHref = (record: NewsRecord) =>
  record.paragraphs ? sitePath(`/news/${record.id}/`) : record.url;

export const recordDate = (record: NewsRecord) =>
  record.publishedAt ?? record.observedAt;

export const dateLabel = (record: NewsRecord) =>
  record.publishedAt ? '发布于' : '核对于';
