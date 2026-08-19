import { defineConfig } from 'vite'

export default defineConfig({
  root: 'client',
  // 部署到反代子路径时（生产环境挂在 /sg/ 下）资源引用必须带前缀，
  // 否则 index.html 里会去请求宿主站点根目录的 /assets/*，拿回 404 或别人的 SPA。
  // 本地开发不设这个变量，base 保持 '/'。
  base: process.env.BASE_PATH ?? '/',
  build: { outDir: '../dist/client', emptyOutDir: true },
  server: { port: 5173 },
})
