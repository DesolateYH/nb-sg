import { defineConfig } from 'vite'

export default defineConfig({
  root: 'client',
  // 部署到反代子路径时（生产环境挂在 /sg/ 下）资源引用必须带前缀，
  // 否则 index.html 里会去请求宿主站点根目录的 /assets/*，拿回 404 或别人的 SPA。
  // 本地开发不设这个变量，base 保持 '/'。
  base: process.env.BASE_PATH ?? '/',
  build: { outDir: '../dist/client', emptyOutDir: true },
  // 压缩会把函数名混成单字母，CPU profile 打出来全是 a/b/c，等于没打。
  // keepNames 只保留函数名，其余照常压缩 —— 关掉整个 minify 那条路试过：
  // 产物从 1.4MB 涨到 7.3MB，无头 Chromium 解析不完，页面根本进不去游戏。
  // 只有 scripts/perf.mjs --profile 会设这个变量，生产构建不受影响。
  esbuild: { keepNames: !!process.env.PERF_KEEP_NAMES },
  server: { port: 5173 },
})
