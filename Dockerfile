# better-sqlite3 是原生模块，装的时候先试 prebuild-install 下预编译产物，
# 下不到才回退 node-gyp 源码编译。
#
# 基础镜像必须是 Node 22 及以上：better-sqlite3@12 只为 ABI v127/v137/v141/v147
# （Node 22/24/26）发布了 linux-x64 预编译包，**没有 Node 20 的 v115**。
# 用 node:20 会 100% 回退到源码编译，而 slim 镜像里没有 python3/make/g++，
# 构建必然失败——这不是网络问题，装编译链只是把它变成一次几分钟的编译。
# 选 24 而不是 26：24 是当前的 active LTS。
FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
# 注意：prebuild-install 默认从 GitHub releases 取 better-sqlite3 的预编译产物，
# 但部署机（国内）直连 github 超时、走代理又常在对 github 的 TLS 握手阶段被重置，
# 回退 node-gyp 源码编译则因 slim 镜像没有 python3/make/g++ 必然失败。
# 改从 npmmirror 的二进制镜像取（与 npm registry 一样国内直连可达、不走代理）；
# npm registry 本身仍直连，用 NO_PROXY 排除。具体命令见 deploy/README.md。
ENV npm_config_better_sqlite3_binary_host_mirror=https://registry.npmmirror.com/-/binary/better-sqlite3
RUN npm ci

COPY . .
# 反代子路径前缀。挂在站点根目录时用默认值 '/'。
ARG BASE_PATH=/
ENV BASE_PATH=$BASE_PATH
RUN npm run build

# 裁掉 devDependencies。此刻 better-sqlite3 的 .node 产物已经在 node_modules 里了，
# 运行镜像直接把这份拷过去，就不必在第二个 stage 再联网装一次原生模块——
# 那正是原来构建失败的地方。
RUN npm prune --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/sg.db

COPY package.json package-lock.json ./
# 两个 stage 基础镜像相同，Node ABI 一致，原生模块可以直接搬
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY shared ./shared
COPY server ./server

RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 3000

# 服务端直接用 tsx 跑 TypeScript，所以 tsx 是生产依赖而非 devDependency。
#
# **必须让 node 自己当 PID 1，不能写成 `npx tsx server/index.ts`。**
# 那样 PID 1 是 npx，它再起 `sh -c 'tsx' server/index.ts`，node 成了孙子进程；
# `docker stop` 的 SIGTERM 只发给 PID 1，npx 不把它往下传，于是 server/index.ts
# 里注册的停机流程（结束切磋 → 收存档 → 截止时间内重试落盘）一次都不会跑。
# 线上实测过这个坑：容器退出码 1、日志里只有 `npm error signal SIGTERM`，
# 没有「收到 SIGTERM，开始停机」那两行 —— 最近一个落盘周期内的进度全靠运气。
# 写成 `node --import tsx` 之后 PID 1 就是我们自己的进程，退出码 0、日志齐全。
CMD ["node", "--import", "tsx", "server/index.ts"]
