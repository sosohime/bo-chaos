#!/usr/bin/env bash
set -euo pipefail

fail() { printf '%s\n' "$*" >&2; exit 1; }

[[ $# == 1 || $# == 2 ]] || fail 'Usage: provision-yuanbo-subdomain LABEL [LOCAL_HTTP_PORT]'
label=$1
port=${2:-}
[[ $label =~ ^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$ ]] || fail 'Use a single lowercase DNS label.'
if [[ -n $port ]]; then
    [[ $port =~ ^[1-9][0-9]{0,4}$ ]] && (( port <= 65535 )) || fail 'Invalid upstream port.'
fi
(( EUID == 0 )) || fail 'Run on bo-chaos-101 with sudo.'

host="$label.yuanbo.online"
public_ip=101.34.252.219
webroot=/var/lib/letsencrypt
site="/etc/nginx/conf.d/yuanbo-subdomain-$label.conf"
lineage="/etc/letsencrypt/live/$host"
reload_hook='/usr/sbin/nginx -t && /bin/systemctl reload nginx'

exec 9>/run/lock/yuanbo-subdomain.lock
flock 9
systemctl is-active --quiet nginx || fail 'Nginx must be running.'
systemctl is-enabled --quiet certbot.timer && systemctl is-active --quiet certbot.timer ||
    fail 'certbot.timer must be enabled and active.'
test -r /etc/nginx/snippets/yuanbo-acme.conf || fail 'The HTTP-01 Nginx snippet is missing.'

for nameserver in value.dnspod.net giraffe.dnspod.net; do
    a=$(dig +short +time=4 +tries=1 "@$nameserver" "$host." A)
    aaaa=$(dig +short +time=4 +tries=1 "@$nameserver" "$host." AAAA)
    [[ $a == "$public_ip" && -z $aaaa ]] ||
        fail "DNSPod must return only A $public_ip for $host ($nameserver)."
done

if [[ -e $site || -L $site ]]; then
    [[ -f $site && $(head -n 1 "$site") == "# yuanbo-subdomain $host ${port:-health-only}" ]] ||
        fail "Refusing to replace existing configuration at $site."
    curl -fsS --noproxy '*' --max-time 10 -o /dev/null --resolve "$host:443:127.0.0.1" "https://$host/healthz"
    printf '%s is already configured.\n' "$host"
    exit 0
fi

effective=$(nginx -T 2>/dev/null) || fail 'Current Nginx configuration is invalid.'
if awk -v host="$host" '$1=="server_name" {for (i=2;i<=NF;i++) {gsub(/;$/, "", $i); if ($i==host) found=1}} END {exit !found}' <<< "$effective"; then
    fail "$host already has a Nginx server block."
fi
if [[ -n $port ]]; then
    curl -sS --noproxy '*' --max-time 5 -o /dev/null "http://127.0.0.1:$port/" || fail 'The local HTTP service did not respond.'
fi

tmp=$(mktemp /etc/nginx/conf.d/.yuanbo-subdomain.XXXXXX)
installed=0
complete=0
cleanup() {
    rm -f -- "$tmp"
    if [[ $installed == 1 && $complete == 0 ]]; then
        rm -f -- "$site"
        nginx -t && systemctl reload nginx
    fi
}
trap cleanup EXIT

cat > "$tmp" <<EOF
server {
    listen 80;
    server_name $host;
    include /etc/nginx/snippets/yuanbo-acme.conf;
    location / { return 404; }
}
EOF
mv -T -- "$tmp" "$site"
installed=1
nginx -t
systemctl reload nginx

certbot certonly --non-interactive --keep-until-expiring --webroot -w "$webroot" \
    --cert-name "$host" -d "$host" \
    --deploy-hook "$reload_hook"
grep -Fqx "renew_hook = $reload_hook" "/etc/letsencrypt/renewal/$host.conf" ||
    fail 'The certificate is missing its Nginx reload hook.'

{
    cat <<EOF
# yuanbo-subdomain $host ${port:-health-only}
server {
    listen 80;
    server_name $host;
    include /etc/nginx/snippets/yuanbo-acme.conf;
    location / { return 301 https://$host\$request_uri; }
}
server {
    listen 443 ssl;
    server_name $host;
    ssl_certificate $lineage/fullchain.pem;
    ssl_certificate_key $lineage/privkey.pem;
    location = /healthz { return 204; }
EOF
    if [[ -n $port ]]; then
        cat <<EOF
    location / {
        proxy_pass http://127.0.0.1:$port;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
EOF
    else
        printf '    location / { return 404; }\n'
    fi
    printf '}\n'
} > "$tmp"
mv -T -- "$tmp" "$site"
nginx -t
systemctl reload nginx
curl -fsS --noproxy '*' --max-time 10 -o /dev/null --resolve "$host:443:127.0.0.1" "https://$host/healthz"
complete=1
printf 'Ready: https://%s/healthz\n' "$host"
