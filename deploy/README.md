# 部署到 example.com

线上地址：**http://example.com/sg/**

## 拓扑

那台机器 80 端口早就被另一个项目（`market`）的 nginx 容器独占了，
根路径 `/` 是它的 React 站。所以 nb-sg 不占宿主机端口，
而是接进 market 的 docker 网络，由那个 nginx 反代过来：

```
公网 :80
  └─ market-web-1 (nginx, listen 80 default_server)
       ├─ location /      → market 自己的 SPA        （未改动）
       ├─ location /api/  → market-backend-1:8000    （未改动）
       └─ location /sg/   → nb-sg:3000               ← 本项目
                              （market_default 网络内按容器名解析）
```

这么做的原因：
- 宿主机 3000 端口被 `napcat` 容器占着，nb-sg 用默认端口起不来；
- 走 docker 网络就完全不用发布端口，也不用为它单开防火墙；
- 只往 market 的 nginx 里加一个 `location`，不动它原有的两条规则。

## 前提

- 能以 root 直连 `example.com`（key 认证，不用密码）。
  下面一律写完整的 `root@example.com`，**不要用 SSH 别名**——
  别名只存在于配过 `~/.ssh/config` 的那台机器上，换机器就 `Could not resolve hostname`。
- 目标机上 `market_default` 这个 docker 网络存在（market 项目在跑就有）
- **构建不用走代理**：`better-sqlite3` 的预编译产物默认在 GitHub releases，
  但这台机器直连 github 超时、走 mihomo 代理又常在对 github 的 TLS 握手阶段
  被重置（回退源码编译则因 slim 镜像无编译链必失败）。现在 Dockerfile 里用
  `npm_config_better_sqlite3_binary_host_mirror` 把预编译产物改从国内直连可达的
  npmmirror 取，npm registry 也直连，所以构建全程不需要代理。旧做法
  （传 `BUILD_PROXY=http://172.17.0.1:7890`）只在代理确实能通 github 时才需要。

## 部署步骤

```bash
# 1. 打包源码（从 git 仓库当前提交，避免把本地未提交的临时改动带上去）
git archive --format=tar HEAD | gzip > /tmp/nb-sg-src.tar.gz

# 2. 上传解包
ssh root@example.com 'mkdir -p /root/nb-sg && rm -rf /root/nb-sg/*'
scp /tmp/nb-sg-src.tar.gz root@example.com:/root/nb-sg/
ssh root@example.com 'cd /root/nb-sg && tar xzf nb-sg-src.tar.gz && rm nb-sg-src.tar.gz'

# 3. 构建（预编译产物走 Dockerfile 里的 npmmirror，不需要代理）
ssh root@example.com 'cd /root/nb-sg && \
  docker compose -f deploy/docker-compose.yml build'

# 4. 启动 / 更新
ssh root@example.com 'cd /root/nb-sg && docker compose -f deploy/docker-compose.yml up -d'

# 5. 验证（从你自己的机器跑，走公网）
node scripts/verify-deploy.mjs http://example.com/sg/
```

nginx 那侧只在**改过 `deploy/market.conf`** 时才需要重新推（第一次部署、
或者像这次加 gzip 那样动了配置），平常重新部署不用碰：

```bash
scp deploy/market.conf root@example.com:/root/market/deploy/nginx/conf.d/market.conf
ssh root@example.com 'docker exec market-web-1 nginx -t && docker exec market-web-1 nginx -s reload'
```

`nginx -t` 先校验、通过了再 `reload`（不是 `restart`）——reload 是热加载，
market 站不会中断一秒。`/root/market/deploy/nginx/conf.d` 是宿主机 bind mount，
所以改的是宿主机文件，容器重建也不会丢。
改之前的原始配置备份在同目录的 `market.conf.bak-before-nbsg`。

**`location /sg/` 里那段 gzip 不能省。** 这台机器的公网上行实测只有
~78 KB/s（`curl` 拉 1.34MB 的 bundle 要 17~19 秒），不压首屏就慢到像打不开。
`gzip_proxied any` 与 `gzip_types` 两条都是必需的：nginx 默认既不压反代来的
响应，也只压 text/html。验证方式：

```bash
curl -s -o /dev/null -H 'Accept-Encoding: gzip' -w '%{size_download}\n' \
  http://example.com/sg/assets/index-*.js
```

拿到的数远小于 1.34MB 才算生效。

## 踩过的坑

**基础镜像必须 Node 22+。** `better-sqlite3@12` 只为 ABI v127/v137/v141/v147
（Node 22/24/26）发布了 linux-x64 预编译包，**没有 Node 20 的 v115**。
原来的 `node:20-bookworm-slim` 会 100% 回退到 node-gyp 源码编译，
而 slim 镜像里没有 python3/make/g++，构建必然失败。
现在用 `node:24-bookworm-slim`（当前 active LTS）。
注意这跟"装编译链就好了"是两码事——装编译链只是把必然失败变成一次几分钟的编译。

**子路径部署要改代码，不是纯运维配置。** 客户端原来把 WS 地址写死成
`ws://location.host`（根路径）。挂到 `/sg/` 下之后，页面能打开但 WS 会连到
market 站的根路径去，握手被它的 nginx 吃掉，客户端进无限重连。
现在 `vite.config.ts` 的 `base` 由 `BASE_PATH` 环境变量驱动，
`serverUrl()` 读 `import.meta.env.BASE_URL` 拼前缀，两边自动一致。
**`BASE_PATH`（compose 里）和 nginx 的 `location` 前缀必须一样，改一个就白屏。**

**`proxy_pass http://nb-sg:3000/` 末尾的斜杠不能少。** 带斜杠才会剥掉 `/sg/`
前缀，容器里的 `express.static` 收到的是 `/assets/xxx`；漏了斜杠它会收到
`/sg/assets/xxx`，全部 404。

**WS 要 `proxy_http_version 1.1` + `Upgrade`/`Connection` 头**，
否则握手被降级成普通 HTTP。另外 `proxy_read_timeout` 默认 60s 会把空闲的
长连接掐掉，已放大到 3600s。

## 运维

```bash
ssh root@example.com 'docker logs -f nb-sg'                                    # 看日志
ssh root@example.com 'cd /root/nb-sg && docker compose -f deploy/docker-compose.yml restart'
ssh root@example.com 'docker volume inspect nb-sg_nb-sg-data'                  # 存档位置
```

存档（SQLite）在 named volume `nb-sg_nb-sg-data` 里，重建容器不会丢；
`docker compose down -v` 会删掉它，别手滑。
