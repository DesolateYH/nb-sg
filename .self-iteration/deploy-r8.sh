#!/usr/bin/env bash
# 按 deploy/README.md 的流程部署当前 HEAD 到 example.com/sg/。
# 用 ~/.ssh/deploy_key（~/.ssh/config 只配了 github，默认不会用它连生产机）。
set -euo pipefail
cd "$(dirname "$0")/.."
KEY="$HOME/.ssh/deploy_key"
HOST="root@example.com"
OPTS="-i $KEY -o StrictHostKeyChecking=accept-new -o BatchMode=yes -o ConnectTimeout=20"
SSH="ssh $OPTS $HOST"
SCP="scp $OPTS"

echo "== 1/5 打包 HEAD（只含已提交内容） =="
git archive --format=tar HEAD | gzip > /tmp/nb-sg-src.tar.gz
ls -lh /tmp/nb-sg-src.tar.gz

echo "== 2/5 上传解包 =="
$SSH 'mkdir -p /root/nb-sg && rm -rf /root/nb-sg/*'
$SCP /tmp/nb-sg-src.tar.gz "$HOST:/root/nb-sg/"
$SSH 'cd /root/nb-sg && tar xzf nb-sg-src.tar.gz && rm nb-sg-src.tar.gz'

echo "== 3/5 构建 =="
$SSH 'cd /root/nb-sg && docker compose -f deploy/docker-compose.yml build'

echo "== 4/5 启动/更新 =="
$SSH 'cd /root/nb-sg && docker compose -f deploy/docker-compose.yml up -d'

echo "== 5/5 公网验证 =="
# 站点强制 HTTP→HTTPS 且用自签证书；TLS 开关只作用于这个验证进程，不改代码或配置
# 容器刚 up -d 时 nginx 旧 upstream 还会短暂 502，先等站点真的返回 200 再验证
for i in $(seq 1 12); do
  code=$(curl -sk -o /dev/null -w '%{http_code}' --max-time 5 https://example.com/sg/ || true)
  [ "$code" = "200" ] && break
  echo "等待站点就绪（$i/12，HTTP $code）"
  sleep 5
done
NODE_TLS_REJECT_UNAUTHORIZED=0 node scripts/verify-deploy.mjs https://example.com/sg/
