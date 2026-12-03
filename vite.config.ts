import { defineConfig } from 'vite'

/**
 * 构建时刻，注入成客户端里的 `__BUILD_AT__`（读取处见 client/ui/buildInfo.ts，
 * 界面上显示成「版本构建于 …」）。
 *
 * **每次 `vite build` 重新取当下时间** —— 线上产物里的这个值就是这次部署真正
 * 构建完的时刻。部署完打开页面日期没变，说明拿到的还是旧产物（部署没成功，
 * 或浏览器/反代缓存没刷）。`vite dev` 同样会取当下时间，本地看到的就是此刻。
 *
 * 需要可复现构建时用 `BUILD_AT=… npm run build` 覆盖；空串视为没设。
 */
const BUILD_AT = process.env.BUILD_AT || new Date().toISOString()

export default defineConfig({
  root: 'client',
  // 值必须是**完整的 JS 表达式**，所以先 JSON.stringify 成字符串字面量
  define: { __BUILD_AT__: JSON.stringify(BUILD_AT) },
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
