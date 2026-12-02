# yuanbo.online 子域名 HTTPS

在 DNSPod 的 `yuanbo.online` 域名里，为新主机名新增一条默认线路的 A 记录，指向 `101.34.252.219`。例如 `tls-check.yuanbo.online` 的主机记录填 `tls-check`。两个权威服务器均返回该 IPv4 后，在 `bo-chaos-101` 执行。

```sh
sudo provision-yuanbo-subdomain tls-check
```

省略端口会生成仅供检查的站点，`/healthz` 返回 204。若已有 HTTP 服务监听本机端口，创建时把端口放在第二个参数。

```sh
sudo provision-yuanbo-subdomain app 3080
```

脚本先配置 HTTP-01 验证，再通过 Let’s Encrypt 申请该域名的独立证书。HTTP 平时跳转到 HTTPS，续期验证路径仍可用。每张新证书由现有 `certbot.timer` 定时处理，续期成功后会校验 Nginx 配置并平滑重载。需要新增整组通配符证书时，另走 DNS-01。

从公网检查域名后，在服务器模拟续期。

```sh
curl -fsSI https://tls-check.yuanbo.online/healthz
sudo certbot renew --cert-name tls-check.yuanbo.online --dry-run
systemctl list-timers certbot.timer
```

服务器的 Certbot 2.1 模拟续期不会执行部署钩子。需要单独确认重载时，执行配置中的同一条命令。

```sh
sudo nginx -t && sudo systemctl reload nginx
```

重复执行相同参数只核对已有站点。脚本申请证书或加载配置失败时移除本次生成的站点配置，已签发的证书可用于重试。公网 HTTPS 验证以正常证书校验为准。
