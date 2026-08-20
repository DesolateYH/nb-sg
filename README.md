# 巴郡东郊 —— 俯视角三国联机 Demo

浏览器里多人联机的俯视角动作 demo，操作照 LoL / 王者荣耀那类：
右键移动、右键点怪普攻、Q 放技能。一张地图（巴郡东郊，2400×2400 方形谷地，
中心村出生、越往外怪越强）、4 个职业（剑侍 / 豪杰 / 阴阳士 / 仙术士）、
3 种怪（竹叶青 / 小猕猴 / 红貂）、打怪掉秘籍解锁技能。

职业招式名、数值、怪物与物品仍取自《QQ三国》，但**操作方式不是原作的横版**。
横版那一版停在 `2a6c30c`，转向的设计与理由（含代价）见
`docs/superpowers/specs/2026-08-20-topdown-moba-pivot-design.md`，
实现计划见 `docs/superpowers/plans/2026-08-20-topdown-moba-pivot.md`。

早期的横版设计文档 `2026-08-19-qq-sanguo-2d-demo-design.md` 与
`2026-08-20-bajun-east-terrain-design.md` 保留作历史，**已不描述当前实现**。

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

| 功能 | 操作 |
|---|---|
| 移动 | 右键点地 |
| 普攻 | 右键点怪 —— 自动走进射程，之后按 CD 持续攻击 |
| 技能 | `Q`（需先捡到本职业秘籍）。狂炎涌要选落点：按 Q 出指示圈，左键确认 / 右键取消 |
| 停手 | `S` |
| 金创药 | `D` |
| 拾取 | `C` |
| 背包 | `F2` |
| 聊天 | Enter 发送，Esc 取消 |

`D` / `C` / `F2` 照搬《QQ三国》原作，其余按 LoL 的习惯。

**普攻是锁定必中的。** 右键点中一只怪就锁定它，走进射程后自动按 CD 出手，
不需要瞄准。远程职业（阴阳士 / 仙术士）发的是追踪弹道，飞行只是表演。
**技能仍然要瞄**：剑荡八荒是以自己为圆心的圆，狂炎涌要点落点，打空了就是打空了。

横版那一版的说明是「没有 TAB 锁定目标，几何 hitbox 判定，朝向错了就砍空气」。
转成 MOBA 操作等于把这条设计决定**反过来了**，代价与理由见设计文档第 1.1 节。
连带的损失：横版时代靠命中盒高度表达的「豪杰斧头扫得更高」消失了，
剑侍与豪杰射程都是 60，职业差异只剩血量 / 攻击力 / 攻速 / 移速。

## 架构一句话

单个 Node 进程同时托管静态页面、WebSocket 与 20Hz 权威循环。
移动/寻路/技能判定全部实现在 `shared/` 下的纯函数里，服务器与浏览器
调用同一份代码；客户端对自己的角色做预测与和解，对其他实体做 100ms
延迟插值。存档落 SQLite 单表。

`shared/sim.ts` 与 `shared/pathfind.ts` 是整个设计的支点，两者都不引用任何
环境 API。寻路是**整数网格 A***——代价 10/14、启发式、邻居遍历顺序、开表打破
平手全部整数化，没有任何浮点比较参与选路，所以服务端与客户端从同一组起终点
算出的路径逐格相同，**路径因此不用进协议**。

客户端另外为每个 seq 记一份 path 快照，和解时以 ackSeq 那一刻的路径为基准——
用当前路径当基准会跳过 waypoint 并发散，这是这次转向里最容易踩的一个坑。
无丢包时纠偏距离恒为 0，由 `tests/reconciler.test.ts` 连续跑 200 步断言。

渲染是伪 2.5D：`screen.y = world.y × 0.6 − height`，只有 `client/render/project.ts`
一处知道这个系数，模拟层完全不认识它，世界坐标永远是方的。

## 测试

```bash
npm test         # Vitest：模拟层单测 + 寻路确定性 + 地图硬约束 + WebSocket 集成测试
npm run typecheck
```

三条值得单独一提的测试：

- `tests/sim.pathfind.test.ts` —— 200 组随机起终点，两次独立调用 A* 的输出数组
  必须严格深相等。这是「路径不用进协议」这个决定的可执行凭证。
- `tests/map.test.ts` —— 地图的三条硬约束：从中心村泛洪可达全部刷怪点且
  **可达格数等于全部可通行格数（零孤岛）**；每个刷怪点的巡逻圆全程落在可通行格里；
  怪种与所在环对应。障碍坐标改一个像素就可能挂，这是故意的。
- `tests/reconciler.test.ts` —— 连续和解 200 步纠偏恒趋近 0，以及客户端跑在
  服务端前面 20 步时仍不发散。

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

当前是程序化绘制的几何剪影（全部用 Phaser `Graphics` 画，不加载任何素材文件）：
三环地面 + 竹丛 / 溪水 / 断墙三种障碍 + 竖立色块角色。腾讯的原始美术有版权不能用，
CC0 贴图需要人工逐个核对许可证，尚未执行。

渲染层集中在 `client/render/`，四个文件各管一件事：
`project.ts` 投影换算（唯一知道 `Y_SCALE` 的地方）、`Backdrop.ts` 三环地面、
`Sprites.ts` 障碍与实体、`Effects.ts` 技能特效。

特效的一条铁律：**几何一律从 `CLASSES[cls]` 的 `AttackSpec` 现算，不写死任何
半径与射程**。改了 `shared/classes.ts` 的数值，射程环、爆炸圈、预警圈会自动跟着变。
俯视角下还多一条：世界里的圆在屏幕上必须画成椭圆（纵向压 0.6），
画成正圆就会跟实际判定范围对不上——而「画的就是判定框本身」正是这套特效的验收方式。
