# Task Record: Notebook 1.0.8 and subdomain HTTPS

- State: handoff
- Mode: full
- Started: 2026-12-02
- Branch: codex/group-rank-share-return
- Request: Upload the cross-group fix as a development release and provision renewable HTTPS for subdomains.

## Acceptance Boundaries

- Update the dedicated GroupRank service and upload the verified development package to app `wxe185bc2feabae6a8`.
- Keep Nginx and Certbot on `bo-chaos-101`. Provision individual subdomain certificates with automatic renewal and reload.
- Rehearse the GroupRank migration against a restored backup and check that the candidate is the process serving traffic.

## Actions

- Rehearsed the nullable source locator migration against a restored backup. The candidate went from HTTP 503 before the migration to HTTP 200 with the column. A private read returned 401 without authentication.
- Applied the migration and switched only the independent GroupRank service to `20261202-share-return-74340676997f`. PM2 and `current` identify the candidate, and unrelated process IDs agree with the baseline.
- Validated the 54-file, 1,571,766-byte WeChat candidate with the official WXML compiler. The DevTools simulator opened the welcome page and DevTools confirmed upload of 1.0.8.
- Installed `/usr/local/sbin/provision-yuanbo-subdomain` on `bo-chaos-101`. Verified fail-fast guards for invalid labels, invalid ports and missing DNS. Verified successful live Certbot staging renewal for `yuanbo.online`/`www.yuanbo.online`, plus the active timer and the existing Nginx deploy hook.

## Handoff / Archive Notes

- Proposed first end-to-end provisioning test is `tls-check.yuanbo.online`, with a 204 health endpoint only. DNSPod requires interactive sign-in before adding its A record and verifying its public certificate and simulated renewal.
- Development upload is complete. Real-device verification in two WeChat groups is pending.
- Archive path: `.agents/tasks/archive/2026-12-02-notebook-108-and-subdomain-https.md`.
