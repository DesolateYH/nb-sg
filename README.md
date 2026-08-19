# 巴郡东郊 —— QQ三国风格横版 2D 联机 Demo

浏览器里多人联机的横版动作 demo，玩法与内容模仿《QQ三国》。
一张地图（巴郡东郊）、4 个职业（剑侍 / 豪杰 / 阴阳士 / 仙术士）、
3 种怪（竹叶青 / 小猕猴 / 红貂）、打怪掉秘籍解锁技能。

设计文档见 `docs/superpowers/specs/2026-08-19-qq-sanguo-2d-demo-design.md`，
实现计划见 `docs/superpowers/plans/2026-08-19-qq-sanguo-2d-demo.md`。

## 本地开发

需要 Node 20+。

**两条命令要开两个终端分别跑**，不能写在同一行：

```bash
# 终端 1 —— 权威服务器，:3000
npm run dev:server

# 终端 2 —— Vite 开发服务器，:5173
npm run dev:client
```

浏览器打开 http://localhost:5173 。开两个窗口就能联机。

### 换了 Node 版本之后

`better-sqlite3` 是原生模块，编译产物绑定具体的 Node ABI。切换 Node
大版本后启动会报：

```
Error: The module '.../better_sqlite3.node' was compiled against a
different Node.js version using NODE_MODULE_VERSION 115. This version
of Node.js requires NODE_MODULE_VERSION 147.
```

重编即可：

```bash
npm rebuild better-sqlite3
```

## 容器运行

```bash
docker build -t nb-sg .
docker run --rm -p 3000:3000 -v nb-sg-data:/data nb-sg
```

打开 http://localhost:3000 。存档落在名为 `nb-sg-data` 的 volume 里。

镜像基于 `node:24-bookworm-slim`，**不能降到 Node 20**：`better-sqlite3@12`
只为 ABI v127/v137/v141/v147（Node 22/24/26）发布了 linux-x64 预编译包，
没有 Node 20 的 v115，那样会无条件回退到 node-gyp 源码编译，而 slim 镜像里
没有 python3/make/g++，构建必然失败。

预编译产物托管在 GitHub releases 上。若构建机直连 github 不通（国内机器常见），
构建时传代理，否则同样会掉进上面那个源码编译的坑：

```bash
docker build --build-arg HTTPS_PROXY=http://<代理> --build-arg HTTP_PROXY=http://<代理> \
  --build-arg NO_PROXY=registry.npmjs.org -t nb-sg .
```

## 线上部署

已部署在 **http://120.48.178.102/sg/** 。
拓扑、步骤、踩过的坑见 [`deploy/README.md`](deploy/README.md)。

部署后可随时验证：

```bash
node scripts/verify-deploy.mjs http://120.48.178.102/sg/
```

## 操作

键位照搬《QQ三国》官方设定。

| 功能 | 键 |
|---|---|
| 移动 | ← → |
| 跳跃 | 空格 |
| 普攻 | A |
| 技能 | S（需先捡到本职业秘籍） |
| 金创药 | D |
| 拾取 | C |
| 背包 | F2 |
| 聊天 | Enter 发送，Esc 取消 |

**没有 TAB 锁定目标。** 原作是锁定制，这里是几何 hitbox 判定——朝向错了就砍空气。

## 架构一句话

单个 Node 进程同时托管静态页面、WebSocket 与 20Hz 权威循环。
移动/碰撞/技能判定全部实现在 `shared/` 下的纯函数里，服务器与浏览器
调用同一份代码；客户端对自己的角色做预测与和解，对其他实体做 100ms
延迟插值。存档落 SQLite 单表。

`shared/sim.ts` 是整个设计的支点：它不引用任何环境 API，两端跑的是
同一份实现，所以无丢包时和解的纠偏距离恒为 0，画面不抖。

## 测试

```bash
npm test         # Vitest：模拟层单测 + WebSocket 集成测试
npm run typecheck
```

`scripts/` 下另有 7 个端到端验收脚本，每个都起一个真实服务器 + 真实
WebSocket 客户端跑完整链路：

```bash
npx tsx scripts/smoke.mjs            # 联机核心：托管、握手、同屏、战斗
npx tsx scripts/smoke-skills.mjs     # 4 职业普攻与技能，5 种判定原型
npx tsx scripts/smoke-progress.mjs   # 击杀 → 经验 → 升级 → 属性提升
npx tsx scripts/smoke-loot.mjs       # 掉落 → 拾取 → 秘籍解锁 → 用药
npx tsx scripts/smoke-save.mjs       # 存档跨真实关服重启存活
npx tsx scripts/smoke-death.mjs      # 死亡 → 3 秒倒计时 → 复活
npx tsx scripts/smoke-reconnect.mjs  # 掉线后带 token 重连恢复角色
```

## 这不是什么

**没有账号系统。** 身份是浏览器 localStorage 里一枚明文 token，
谁拿到谁就是那个角色。token 只在 `welcome` 消息里单发给本人，
不进任何广播字段——但它终究是个无密码的裸凭据。

**没有反外挂。** 服务器权威能挡住改客户端内存改位置改伤害，
但挡不住自动化脚本。

这两件事**都还没解决**，但服务已经挂在公网上了（http://120.48.178.102/sg/ ）。
当前是按"给人试玩的 demo"接受这个风险的：没有真实账号、没有值钱数据，
最坏情况是有人顶替别人的角色或刷怪。真要长期开放，先补账号系统。

## 美术素材

当前是色块渲染。接入 CC0 像素素材是计划里的 Task 18，需要人工下载并
逐个核对许可证，尚未执行。渲染层集中在 `client/render/Sprites.ts`，
换贴图不改任何逻辑代码。素材契约与候选来源见实现计划 Task 18。
