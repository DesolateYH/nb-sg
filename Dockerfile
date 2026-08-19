# 用 Debian slim 而不是 alpine：better-sqlite3 是原生模块，
# glibc 上能直接下到预编译产物，musl 上多半要现场 node-gyp 编译。
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/sg.db

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY shared ./shared
COPY server ./server

RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 3000

# 服务端直接用 tsx 跑 TypeScript，所以 tsx 是生产依赖而非 devDependency
CMD ["npx", "tsx", "server/index.ts"]
