import { canRestoreReport, type ReviewAction, type ReviewQueue, type ReviewTab } from './review.service';
import { operatorRoles, type Operator, type ReviewAuthService } from './review-auth.service';

const escape = (value: string) => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]!);

const reasons: Record<string, string> = {
  inappropriate: '不当内容', privacy: '涉及隐私', other: '其他问题',
};

const date = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false,
});

const actions = {
  keep: { button: '保留榜单', notice: '已处理，保留榜单。' },
  hide: { button: '确认下架', notice: '已下架，成绩已保留。' },
  restore: { button: '确认恢复', notice: '已恢复榜单。' },
};

const roles: Record<string, string> = { viewer: '只读', reviewer: '审核员', admin: '管理员', disabled: '已停用' };

const css = `
:root { color-scheme:light; --ink:#202928; --muted:#58645f; --line:#dbe1da; --accent:#23644e; --paper:#fbfcf8; --rust:#a13927; }
* { box-sizing:border-box; }
body { margin:0; background:#eef1ea; color:var(--ink); font:15px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft Yahei",sans-serif; }
main { width:min(820px,100%); margin:auto; padding:48px 28px 64px; }
header { border-top:4px solid var(--accent); padding:22px 0 18px; }
.brand { color:var(--accent); margin:0; font-weight:700; }
.account { display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin:12px 0 0; color:var(--muted); }
.account button { min-height:32px; padding:3px 9px; }
.account a, .login { color:var(--accent); font-weight:700; }
h1 { margin:5px 0 0; font-size:clamp(27px,5vw,40px); letter-spacing:-.035em; line-height:1.25; }
nav { display:flex; gap:24px; border-bottom:1px solid var(--line); margin-bottom:20px; }
nav a { display:inline-flex; align-items:center; gap:7px; color:var(--muted); padding:12px 2px; text-decoration:none; border-bottom:3px solid transparent; }
nav a[aria-current=page] { font-weight:700; border-color:var(--accent); color:var(--ink); }
.counter { color:var(--muted); font-size:13px; font-variant-numeric:tabular-nums; }
.report { padding:20px; background:var(--paper); border:1px solid var(--line); border-radius:10px; margin-bottom:12px; }
.report-head { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:12px; }
h2 { margin:3px 0; font-size:21px; line-height:1.3; overflow-wrap:anywhere; }
.reason { color:var(--rust); font-size:13px; font-weight:700; }
.stamp { color:var(--muted); font-size:13px; text-align:right; }
.stamp strong { display:block; color:var(--accent); }
.description { margin:12px 0 0; color:var(--muted); white-space:pre-wrap; overflow-wrap:anywhere; }
.identity { margin:10px 0 0; color:var(--muted); font-size:12px; overflow-wrap:anywhere; }
.actions { display:flex; align-items:flex-start; flex-wrap:wrap; gap:8px; border-top:1px solid var(--line); margin-top:16px; padding-top:13px; }
button, summary, .pager a { min-height:40px; font:inherit; font-weight:650; color:var(--ink); background:transparent; border:1px solid var(--line); border-radius:6px; padding:7px 12px; cursor:pointer; }
button:hover, summary:hover, .pager a:hover { background:#e8eee6; }
button.danger { border-color:var(--rust); background:var(--rust); color:white; }
button.danger:hover { background:#802c1e; }
details[open] { flex-basis:100%; padding:12px; border-radius:7px; background:#f0f2ec; }
details[open] summary { border-color:transparent; padding-left:0; }
details p { margin:4px 0 10px; }
label { display:block; margin:0 0 7px; }
textarea, select { font:inherit; padding:7px; border:1px solid var(--line); border-radius:6px; background:white; color:var(--ink); }
textarea { display:block; width:min(100%,420px); margin-top:4px; resize:vertical; }
.notice, .empty { padding:16px; margin:0 0 16px; background:var(--paper); border:1px solid var(--line); border-radius:7px; }
.notice { border-left:4px solid var(--accent); }
.pager { display:flex; justify-content:space-between; align-items:center; gap:12px; color:var(--muted); padding-top:9px; }
.pager a { color:var(--accent); text-decoration:none; }
:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }
@media (max-width:480px) {
  main { padding:24px 14px 40px; } .report { padding:14px; }
  .report-head { grid-template-columns:minmax(0,1fr); gap:4px; }
  .stamp { text-align:left; } .stamp strong { display:inline; margin-right:6px; }
}
`;

type Report = ReviewQueue['reports'][number];

function form(report: Report, action: ReviewAction, token: string, tab: ReviewTab, page: number) {
  return `<form action="/review" method="post">
    <input type="hidden" name="token" value="${escape(token)}">
    <input type="hidden" name="report" value="${escape(report.id)}">
    <input type="hidden" name="reason" value="${escape(report.reason)}">
    <input type="hidden" name="action" value="${action}">
    <input type="hidden" name="tab" value="${tab}">
    <input type="hidden" name="page" value="${page}">
    ${action === 'keep' ? '' : '<label>处理理由<textarea name="note" maxlength="240" rows="2" required></textarea></label>'}
    <button${action === 'hide' ? ' class="danger"' : ''}>${actions[action].button}</button>
  </form>`;
}

function reportCard(report: Report, token: string, tab: ReviewTab, page: number, canDecide: boolean) {
  const snapshot = report.board.templateSnapshot;
  const info = snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) ? snapshot : {};
  const title = typeof info.name === 'string' ? info.name : '未命名榜单';
  const description = typeof info.description === 'string' ? info.description : '';
  const reason = reasons[report.reason] || '其他问题';
  const pending = !report.reviewDecision && !report.board.deletedAt;
  const hidden = !!report.board.moderationHiddenAt;
  const status = hidden ? '已下架' : report.board.deletedAt ? '已移除'
    : report.reviewDecision === 'hidden' ? '已恢复' : report.reviewDecision === 'kept' ? '已保留' : '';
  return `<article class="report">
    <div class="report-head">
      <div><span class="reason">${escape(reason)}</span><h2>${escape(title)}</h2></div>
      <div class="stamp">${status ? `<strong>${status}</strong>` : ''}<time datetime="${report.createdAt.toISOString()}">${date.format(report.createdAt)}</time></div>
    </div>
    ${description ? `<p class="description">${escape(description)}</p>` : ''}
    <p class="identity">榜单 ${escape(report.boardId)}${report.reviewedAt ? ` · 处理于 ${date.format(report.reviewedAt)}` : ''}</p>
    ${canDecide && pending ? `<div class="actions">
      ${form(report, 'keep', token, tab, page)}
      <details><summary>下架…</summary><p>下架后群友将无法打开这张榜单，已有记录会保留。</p>${form(report, 'hide', token, tab, page)}</details>
    </div>` : canDecide && canRestoreReport(report) ? `<div class="actions">
      <details><summary>恢复…</summary><p>恢复后群友可以重新打开榜单和原有记录。</p>${form(report, 'restore', token, tab, page)}</details>
    </div>` : ''}
  </article>`;
}

function account(operator: Operator, token: string, showOperators: boolean) {
  return `<div class="account"><span>@${escape(operator.login)} · ${roles[operator.role]}</span>
    ${showOperators ? '<a href="/operators">运营权限</a>' : operator.role === 'admin' ? '<a href="/">举报审核</a>' : ''}
    <form action="/logout" method="post"><input type="hidden" name="token" value="${escape(token)}"><button>退出</button></form>
  </div>`;
}

export function reviewPage(queue: ReviewQueue, tab: ReviewTab, token: string, operator: Operator, notice = '') {
  const { reports, pendingCount, historyCount, page, pages } = queue;
  const link = (target: ReviewTab, title: string, count: number) =>
    `<a href="/?tab=${target}"${tab === target ? ' aria-current="page"' : ''}>${title}<span class="counter">${count}</span></a>`;
  const pageLink = (target: number, text: string) => `<a href="/?tab=${tab}&amp;page=${target}">${text}</a>`;
  const message = actions[notice as ReviewAction]?.notice;
  return document(`<main>
    <header><p class="brand">博哥的小本儿</p><h1>举报审核</h1>${account(operator, token, operator.role === 'admin')}</header>
    <nav aria-label="举报队列">${link('pending', '待处理', pendingCount)}${link('history', '已处理', historyCount)}</nav>
    ${message ? `<p class="notice" role="status">${message}</p>` : ''}
    ${reports.length ? reports.map(report => reportCard(report, token, tab, page, operator.role !== 'viewer')).join('')
      : `<p class="empty">${tab === 'pending' ? '目前没有待处理的举报。' : '目前没有已处理的举报。'}</p>`}
    ${pages > 1 ? `<div class="pager">${page > 1 ? pageLink(page - 1, '上一页') : '<span></span>'}<span>${page} / ${pages}</span>${page < pages ? pageLink(page + 1, '下一页') : '<span></span>'}</div>` : ''}
  </main>`);
}

export function reviewLogin() {
  return document('<main><header><p class="brand">博哥的小本儿</p><h1>举报审核</h1></header><p><a class="login" href="/auth/login">使用 GitHub 登录</a></p></main>');
}

export function operatorsPage(directory: Awaited<ReturnType<ReviewAuthService['directory']>>, operator: Operator, token: string, saved: boolean) {
  const name = new Map(directory.members.map(member => [member.githubId, member.login]));
  return document(`<main><header><p class="brand">博哥的小本儿</p><h1>运营权限</h1>${account(operator, token, false)}</header>
    ${saved ? '<p class="notice" role="status">权限已保存。</p>' : ''}
    ${directory.members.map(member => `<article class="report"><h2>@${escape(member.login)}</h2>
      ${member.owner || member.githubId === operator.githubId ? `<p>${roles[member.role]}</p>` : `<form action="/operators" method="post" class="actions">
        <input type="hidden" name="token" value="${escape(token)}"><input type="hidden" name="githubId" value="${escape(member.githubId)}">
        <label>角色 <select name="role">${operatorRoles.map(role => `<option value="${role}"${role === member.role ? ' selected' : ''}>${roles[role]}</option>`).join('')}</select></label>
        <button>保存权限</button>
      </form>`}</article>`).join('')}
    <h2>最近操作</h2>
    ${directory.audit.length ? `<ol>${directory.audit.map(event => {
      const labels: Record<string, string> = { keep: '保留榜单', hide: '下架榜单', restore: '恢复榜单', role: '调整权限' };
      const details = event.details && typeof event.details === 'object' && !Array.isArray(event.details) ? event.details : {};
      const change = event.action === 'role' && typeof details.to === 'string' ? roles[details.to] : '';
      return `<li>${date.format(event.createdAt)} · @${escape(name.get(event.actorId) || event.actorId)} · ${labels[event.action] || '处理'} · ${escape(name.get(event.targetId) || event.targetId)}${change ? ` · ${change}` : ''}${typeof details.note === 'string' && details.note ? ` · ${escape(details.note)}` : ''}</li>`;
    }).join('')}</ol>` : '<p>目前没有操作记录。</p>'}
  </main>`);
}

export function reviewError(message: string) {
  return document(`<main><header><h1>举报审核</h1></header><p class="notice">${escape(message)}</p><a href="/">返回审核队列</a></main>`);
}

function document(body: string) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>举报审核 · 博哥的小本儿</title><style>${css}</style></head><body>${body}</body></html>`;
}
