# Hub 主页优化设计

日期：2026-11-19

## 1. 背景与目标

服务器上 `http://example.com/hub/` 是服务总览主页，静态文件在
`/root/market/deploy/static/hub/index.html`，由 nginx 的 `location /` 提供。

现状：
- 算命系统 `/sg/fortune/` **没加进去**——导航和卡片都没有。
- 卡片 3 列布局下「日常」组 5 张卡，第二行只填 2 张、留一大块空。
- 卡片无图标、分组无区分，整体朴素。

目标：把算命系统加入 hub，并对主页做**适度美化**（不改配色体系、不动侧栏样式、与报告页风格保持一致）。

## 2. 范围

### 做
- 两处文件同步新增算命系统清单项：
  1. `deploy/static/hub/index.html`：卡片 + 侧栏「其它系统」项
  2. `backend/tools/publishsite/main.go` 的 `navSystems`：同步加一项（注释要求两处保持一致）
- 适度美化：顶部简介区、卡片图标、hover 微动效、分组配色点缀、运维区折叠、卡片自适应密排

### 不做
- 不重新生成那 12 个报告页（报告页侧栏等下次正常发布流程带上）
- 不改配色体系、侧栏样式、footer
- 不改路由/nginx

## 3. 文件清单

| 文件 | 改动 |
|---|---|
| `/root/market/deploy/static/hub/index.html` | 加算命卡片+侧栏项+CSS微调+结构微调 |
| `/root/market/backend/tools/publishsite/main.go` | `navSystems` 加一项 |

注：`index.html` 头部注释说明系统清单只写在「hub 页卡片」和「main.go navSystems」两处，必须同步。

## 4. 具体改动

### 4.1 新增算命系统
- 卡片放在「日常」组，链接 `/sg/fortune/`
- 图标 ☯，名称「QQ三国开包算命」
- 描述：奇门遁甲 / 梅花易数，结合角色 ID、出生年份与所占副本，算出开包时间与方位
- 侧栏「其它系统」加一项 `<a class="sn-item" href="/sg/fortune/">QQ三国开包算命</a>`
- `navSystems` 加 `{"/sg/fortune/", "QQ三国开包算命"}`

### 4.2 适度美化
- **顶部简介区**：标题下加轻量介绍条（一句话说明 + 系统数量小标签），不加图片
- **卡片图标**：每张卡加 emoji 图标（📈📊🪑🧵🎨☯ / 🛠🤖🗄），统一小方块底衬，用 flex 布局让图标与文字对齐
- **hover 微动效**：在现有 `translateY(-2px)` 基础上加 box-shadow 增强、图标轻微放大、border-color 过渡
- **分组配色点缀**：「日常」组卡名前的图标用蓝绿色系，「运维」组用橙黄系（低调）
- **运维区折叠**：用 `<details>` 包裹运维卡片，默认收起，summary 显示「运维（自用，各自带登录）」+ 数量
- **卡片密排**：`minmax(250px,1fr)` → `minmax(230px,1fr)`，860px 宽度下 5 张卡排布更紧凑

### 4.3 保持不变
- 深色侧栏及其 CSS（由 nav.js 注入，不碰）
- 「市场研判报告」卡片和 `<script src="/reports/nav.js">`
- footer 文本
- 整体浅色配色体系

## 5. 验证

- 本地预览：把 hub 静态文件复制到临时目录，起本地 http server，用无头浏览器截图，确认：
  - 算命卡片和侧栏项存在且链接正确
  - 布局无大空白、图标正常、运维区可折叠
  - 移动端（窄屏）不错位
- 线上部署后：`curl http://example.com/hub/` 含算命链接；浏览器截图确认
- 回归：报告页 `/reports/` 仍 200（未重新生成，不受影响）

## 6. 风险与取舍

- hub 的 `index.html` 是手工维护的（非生成物），直接改安全；`nav.js` 和报告页是生成的，不碰。
- `main.go` 改了但不重新生成报告页：报告页侧栏暂时没有算命项，等下次 publishsite 正常发布才带上。用户已确认接受。
- 静态文件改动即时生效（nginx 读宿主机 bind mount），无需 reload nginx。
