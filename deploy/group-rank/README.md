# 博哥的小本儿部署说明

## 运行环境

| 项目            | 位置                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------- |
| 主机            | `bo-chaos-101`                                                                            |
| 公网 API        | `https://yuanbo.online/group-rank`，见[健康检查](https://yuanbo.online/group-rank/health) |
| PM2 进程        | `group-rank-test`，监听 `127.0.0.1:3010`                                                  |
| NestJS 入口     | `apps/backend-nest/dist/group-rank/main.js`                                               |
| 工作目录        | `/usr/soso/group-rank`                                                                    |
| 私有运行配置    | `shared/runtime.env`，权限 600                                                            |
| 独立 PostgreSQL | `group_rank_test`，专用角色 `group_rank_app`                                              |
| 流量入口        | Nginx 代理 `/group-rank/`，微信 request 合法域名为 `https://yuanbo.online`                |

小程序 AppID 为 `wxe185bc2feabae6a8`。AppSecret、签名密钥和数据库凭据均由服务端私有配置提供。健康接口的 `wechat: configured` 仅表示配置齐全，微信登录和群入口需要真机验证。

## 构建和切换

1. 在隔离目录使用冻结锁文件构建 NestJS。运行包使用 Linux 生产依赖和与部署版本匹配的 Prisma Client。
2. 把候选保存到独立的 `releases/<版本>` 目录。记录源码提交和运行文件摘要。确认 `current`、当前 PM2 脚本路径、数据库和回滚基线。
3. 如有数据库迁移，先备份独立库，在临时库恢复并演练迁移。独立库只按顺序执行 [GroupRank 增量 SQL](../../packages/prisma-client/prisma/migrations/)。BoFans 迁移有单独的运行目标。
4. 在独立端口验收候选的健康、模板和权限检查。按迁移要求暂停旧进程写入，再切换 `group-rank-test`。以目标版本目录设置 `GROUP_RANK_RELEASE_ROOT`，使用 [PM2 配置](ecosystem.config.cjs) 重新启动该进程。
5. 核对 `pm_exec_path` 和公网响应。健康及模板应返回 200，未登录读取 `/current-group` 应返回 401。通过后原子更新 `current`，执行 `pm2 save`，核对其他应用进程与站点。

小程序编译和真机预览步骤见[小程序 README](../../apps/group-rank-miniapp/README.md)。

群友代填版本依赖 `20261125000000_group_rank_proxy_recorder`。先在独立库应用新增的可空字段及外键，再切换候选。旧代填的空值沿用创建者归属。已有群友代填数据时，恢复写入前要确认回滚版本也保留逐笔录入人校验。

跨群分享回访依赖 `20261202000000_group_rank_source_board`。先对独立库应用新增的可空字段，再部署群榜服务并发布小程序包。用同一张普通榜单卡验证目标群建榜后再次打开能直达，再用个人成绩卡确认跨群仍提示回原群。

## 举报审核和运营权限

先在独立群榜数据库按顺序应用 `20261202010000_group_rank_report_review` 和 `20261202020000_group_rank_operator_access`，再更新群榜服务。旧举报自动出现在「待处理」。审核员可以保留、下架或恢复榜单。运营下架会保留成绩。旧脚本的 `--hide --apply` 仍执行创建者移除，会清空成绩。

运营使用 GitHub 登录。以 GitHub 用户 ID 关联 `sosohime/bo-chaos` 的贡献名单与当前具有写权限的协作者名单。两项同时成立的个人账号默认只读。管理员可提权或停用成员，仓库权限在下次自动同步时重新校验。成员缓存最多 2 分钟，刷新失败时拒绝使用过期名单。GitHub 的贡献数据可能延迟，新贡献者要等 GitHub 更新名单。网页的处理动作和权限变更记录在独立库。

### 上线配置

1. 在 GitHub 创建专用 OAuth App。Homepage URL 填 `https://ops.yuanbo.online`，Authorization callback URL 填 `https://ops.yuanbo.online/auth/callback`。另准备由仓库管理员签发的 fine-grained token，Repository access 只选 `sosohime/bo-chaos`，权限仅需要 Metadata 读取。
2. 在私有终端运行 `ssh -t bo-chaos-101 /usr/local/sbin/configure-group-rank-review`，按提示录入 OAuth 应用凭据和仓库只读令牌。脚本复用当前独立库连接并创建权限 600 的 `/usr/soso/group-rank/shared/review.env`。GitHub 登录和读仓库使用独立凭据，登录流程只读取用户身份。

   | 变量 | 值 |
   | --- | --- |
   | `GROUP_RANK_REVIEW_ORIGIN` | `https://ops.yuanbo.online` |
   | `GROUP_RANK_REVIEW_OWNER_GITHUB_ID` | 当前仓库所有者 `sosohime` 的 GitHub ID `13673257` |
   | `GROUP_RANK_REVIEW_GITHUB_CLIENT_ID` | OAuth App Client ID |
   | `GROUP_RANK_REVIEW_GITHUB_CLIENT_SECRET` | OAuth App Client Secret |
   | `GROUP_RANK_REVIEW_GITHUB_REPO_TOKEN` | 仅用于读取本仓库协作者权限的 token |

3. 用 `GROUP_RANK_RELEASE_ROOT=<候选运行目录> pm2 start <候选运行目录>/deploy/group-rank/review-ecosystem.config.cjs --only group-rank-review` 启动独立进程，监听 `127.0.0.1:13025`。用 `curl -fsS -H 'Host: ops.yuanbo.online' http://127.0.0.1:13025/` 验证只返回登录页。核对实际进程脚本路径后执行 `pm2 save`。
4. 在 DNSPod 添加 `ops` 的 A 记录。用 `sudo provision-yuanbo-subdomain ops` 签发并启用续期。备份生成的 `/etc/nginx/conf.d/yuanbo-subdomain-ops.conf`，用 [review-nginx.conf](review-nginx.conf) 替换该文件并通过 `nginx -t` 后重载。保留证书续期验证路径。公网验证登录、角色、撤权及 `certbot renew --cert-name ops.yuanbo.online --dry-run`。

## 回滚

用保留的上一版本目录启动 `group-rank-test`，核对健康和实际入口，再原子恢复 `current` 并执行 `pm2 save`。代码回滚保留新增字段、图片和已有记录。数据库恢复是独立操作，需要另行确认。

## 最近一次部署验证

2026-12-02 群榜后端已切换到 `20261202-review-ops-d2bbe713dfd2`，基线为 `20261202-share-return-74340676997f`。恢复生产备份演练通过后，在独立库应用举报审核和运营权限两项迁移。健康和模板接口返回 200，未登录读群目录返回 401。其他 PM2 进程未重启。独立审核进程和公网域名等待 GitHub 应用凭据和 DNS 解析。

微信开发版 1.0.9 已于 2026-12-02 编译并上传，包含升级后的群榜回访和成绩改小入口。微信开发者工具确认上传成功，正式版升级仍待真机验证。

[早期部署与排障记录](https://github.com/sosohime/bo-chaos/blob/51e4e9a19f6974d4d65d15acc48adbee44188c6a/deploy/group-rank/README.md)
