# 巴郡东郊 —— 俯视角三国联机 Demo

浏览器里多人联机的俯视角动作 demo，操作照 LoL / 王者荣耀那类：
右键移动、右键点怪普攻、Q 放技能。一张地图（巴郡东郊，2400×2400 方形谷地，
中心村出生、越往外怪越强）、**官方 6 个基础职业全部实现**（剑侍 / 豪杰 /
阴阳士 / 仙术士 / 唤灵 / 游侠）、3 种怪（竹叶青 / 小猕猴 / 红貂）、
打怪掉秘籍解锁技能。

职业名、招式名、攻击距离、怪物与物品都取自《QQ三国》官网资料站，
考据结果与出处集中在
[`docs/superpowers/reference/qq-sanguo-official-data.md`](docs/superpowers/reference/qq-sanguo-official-data.md)
——**那份文档是本仓库数值的唯一出处，改数值前先读它**。

另有一份《QQ三国》玩法知识库挂在 `docs/kb-qqsg/`（git submodule，私有仓库
`DesolateYH/kb-qqsg`）：术语、系统机制、物价、高阶技能、更新公告等，是 AI
整理的二手资料，**只作理解玩法与设计参考用，不作数值出处**。
克隆本仓库后跑 `git submodule update --init` 才会有内容。

但**操作方式不是原作的横版**。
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

已部署在 **http://example.com/sg/** 。
拓扑、步骤、踩过的坑见 [`deploy/README.md`](deploy/README.md)。

部署后可随时验证：

```bash
node scripts/verify-deploy.mjs http://example.com/sg/
```

## 操作

| 功能 | 操作 |
|---|---|
| 移动 | 右键点地 |
| 普攻 | 右键点怪 —— 自动走进射程，之后按 CD 持续攻击 |
| 技能 | `Q`（需先捡到本职业秘籍）。**要瞄的技能**（狂炎涌选落点、灵脉结络选方向、箭阵选放置点）按 Q 后出指示圈，左键确认 / 右键取消；其余按 Q 直接放 |
| 停手 | `S` |
| 金创药 | `D` |
| 拾取 | `C` |
| 菜单 | `Tab` —— 人物 / 背包 / 技能三页，Esc 或再按 Tab 收起 |
| 背包 | `F2` —— 直接开到菜单的背包页；点消耗品即使用 |
| 聊天 | Enter 发送，Esc 取消 |

`D` / `C` / `F2` 照搬《QQ三国》原作，其余按 LoL 的习惯。

**普攻是锁定必中的。** 右键点中一只怪就锁定它，走进射程后自动按 CD 出手，
不需要瞄准。近战两职业（剑侍 / 豪杰）是贴身判定，其余四个（阴阳士 / 仙术士 /
唤灵 / 游侠）发的是追踪弹道，飞行只是表演。
**技能仍然要瞄**：剑荡八荒是以自己为圆心的圆，狂炎涌要点落点，打空了就是打空了。

## 职业与招式

招式名与攻击距离全部来自官网资料站，距离一律取**官方数值 × 0.8**。

| 职业 | 普攻（官方级 / 距离） | 技能（官方级 / 距离） | 判定原型 |
|---|---|---|---|
| 剑侍 | 横剑击（1 级 / 75） | 剑荡八荒（25 级 / 75） | 自身圆形群攻 + 击退 |
| 豪杰 | 开山斧（1 级 / 75） | 霸王斧（1 级 / 75，**CD 18 秒**） | 锁定 + 昏迷 2 秒 |
| 阴阳士 | 炽炎袭（1 级 / 280） | 狂炎涌（1 级 / 280） | 点地圆形群攻，**需蓄气** |
| 仙术士 | 水瀑（1 级 / 210） | 真元入体（5 级 / 未公布） | 己方**单体持续回复**，每 3 秒一跳 |
| 唤灵 | 铃鸣（1 级 / 240） | 灵脉结络（5 级 / 260） | **前方线形**群攻 + 减速 |
| 游侠 | 白羽箭（1 级 / **330**，全场最远） | 箭阵（1 级 / 未公布） | **阵法**：放地上自动攻击附近敌人 |

几条值得一提的还原细节：

- **阴阳士每一招官方都写「需要较长的蓄气时间」**，所以狂炎涌是唯一要蓄气的技能。
- **霸王斧那个 18 秒 CD 是官方明写的数**（「招式使用时间间隔18秒」），不是平衡拍的。
- **真元入体是单体持续回复，不是群疗**。官方原文「令己方单体处于再生状态，
  每 3 秒生命值回复 70 点」。官方真正的群疗是 40 级天降甘霖（范围 420），本 demo 不实现。
- **箭阵的「召唤其他阵法会让该阵法消失」是官方规则**，所以一人同时只有一座。
  对照唤灵的阵法文本没有这条，是游侠特有的。
- 血量 / 攻击力 / 移速**全部是 demo 自创的平衡值**——官方从不公布各职业的初始属性点。
  这批数现在以**四条属性**的形式存在，见下一节。

## 四条属性与菜单

按 `Tab` 出菜单，三页：人物 / 背包 / 技能。人物页上是四条属性——
**武力 / 智力 / 体质 / 敏捷**，各自派生出一件看得见的事：

```
物理伤害基数 = 武力            法术伤害基数 = 智力
生命上限     = 40 + 体质 × 5
攻速间隔     = (75 − 敏捷 × 5) / 100
移速         = 职业常数（四条属性都不驱动它）
```

三件值得一提的事：

- **"照搬 QQ三国 的属性设定"这件事只能照搬形态，不能照搬数值。** 官方
  《人物属性》页只写了一条规则（"初始属性由系统根据职业特色固定分配……
  玩家不能进行相关操作"），**没有任何点数表**。有官方依据的属性名只有
  `武力` 与 `智力`（从技能文本"衰弱（武力智力 −5）"反推），`体质` 与 `敏捷`
  是 demo 自创的。所以六职业的属性向量**全部从转向前的
  maxHp / atk / attackCd 反解**，六个职业刚好全部落在整数上，
  由 `tests/attrs.test.ts` 拿那 18 个数当黄金值钉住——**这次改动数值零变化**。
- **移速不吃敏捷，因为一条属性给不出两个互相冲突的序**：唤灵与阴阳士移速
  相同（200）但攻速差一档，游侠移速比唤灵高、攻速反而慢两档。所以敏捷只
  驱动攻速，移速留在 `CLASSES` 当职业常数。
- **属性不进协议。** `attrsOf(cls, level)` 是纯函数，`level` 已经在
  `PlayerNet` 里，两端各自算必然同值——和"路径不进协议"是同一个论证。
  `SelfNet` / `PlayerNet` / `ClientMsg` 一个字段都没加。

伤害吃哪条属性由 `AttackSpec.dmgType` 决定，**挂在招式上而不是职业上**：
箭阵射的是箭所以物理，铃鸣是法铃音波所以法术。非主属性恒为 0，
所以标错 `dmgType` 的后果是 0 伤害而不是数值偏差，一眼就能看出来。

设计与推导过程见
[`docs/superpowers/specs/2026-08-21-character-menu-attributes-design.md`](docs/superpowers/specs/2026-08-21-character-menu-attributes-design.md)。

## 美术

全部用 Phaser `Graphics` 在代码里画，不加载任何素材文件（腾讯原始美术有版权）。

- **六个职业各有武器剪影**：剑、斧、火符、法杖、法铃、弓。武器指向朝向，
  脚下还有一个朝向小三角——俯视角下 `facing` 是弧度，不这么做完全看不出来。
- **三种怪各有颜色与形体**：竹叶青是**绿蛇**（三角头 + 分叉舌 + 背上菱纹）、
  小猕猴是褐色立姿猴、红貂是锈红长身 + 蓬松尾。「竹叶青」字面就是竹叶的青色，
  之前三种怪共用一个红色是还原错误。
- **四种蜀地场景道具**：中心村角楼上的蜀国朱红旌旗、断墙一端的**汉阙**
  （巴蜀特有的石阙，双阙 + 外挑阙楼）、另一端的石碑、溪水两端的拒马。
  道具位置从障碍本身推导，不另开坐标表，所以改了地图不会漂。

---

横版那一版的说明是「没有 TAB 锁定目标，几何 hitbox 判定，朝向错了就砍空气」。
转成 MOBA 操作等于把这条设计决定**反过来了**，代价与理由见设计文档第 1.1 节。
连带的损失：横版时代靠命中盒高度表达的「豪杰斧头扫得更高」消失了，
剑侍与豪杰射程都是 60，职业差异只剩血量 / 攻击力 / 攻速 / 移速。

## 架构一句话

单个 Node 进程同时托管静态页面、WebSocket 与 20Hz 权威循环。
移动/寻路/技能判定全部实现在 `shared/` 下的纯函数里，服务器与浏览器
调用同一份代码；客户端对自己的角色做预测与和解，对其他实体做 100ms
延迟插值。存档落 SQLite 单表。

判定共 **8 种原型**（锁定 / 自身圆 / 弹道 / 点地圆 / 前方线形 / 阵法 /
己方单体再生 / 群体瞬回），全部集中在 `shared/classes.ts` 的 `AttackSpec`，
服务端 `combatResolve` 与客户端 `Effects` 从同一份 spec 现算，不写死数值。

角色数值集中在 `shared/attrs.ts` 的四条属性里，生命上限 / 伤害基数 / 攻速
全部是它的派生量，`CLASSES` 里已经**没有** maxHp / atk / attackCd 这三个字段了。
`attrsOf(cls, level)` 是纯函数，所以**属性和路径一样不进协议**。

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

四条值得单独一提的测试：

- `tests/attrs.test.ts` —— 六职业 1 级的派生结果必须逐条等于转向四属性**之前**
  那 18 个平衡常数（120/12/0.35 那一批，硬编码在测试里当黄金值），逐级成长也
  必须复现原来的 `+20 血 / +3 攻`。这是「引入属性系统但数值零变化」的可执行凭证。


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
npx tsx scripts/smoke-skills.mjs     # 4 职业的普攻与技能（唤灵/游侠 的两个原型由单测覆盖）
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

这两件事**都还没解决**，但服务已经挂在公网上了（http://example.com/sg/ ）。
当前是按"给人试玩的 demo"接受这个风险的：没有真实账号、没有值钱数据，
最坏情况是有人顶替别人的角色或刷怪。真要长期开放，先补账号系统。

## 渲染层与美术工具

呈现风格与具体道具见上面的「美术」一节。CC0 贴图需要人工逐个核对许可证，尚未执行。

渲染层集中在 `client/render/`，五个文件各管一件事：
`project.ts` 投影换算（唯一知道 `Y_SCALE` 的地方）、`Backdrop.ts` 三环地面、
`Sprites.ts` 障碍与场景道具、`Actors.ts` 角色武器与朝向、`Effects.ts` 技能特效。

改美术时用 `scripts/shot.mjs` 出图对比——它会自动 build、起真服务器 +
无头 Chromium、按参数摆好场面再拍：

```bash
npx tsx scripts/shot.mjs --lineup --hud off      # 六个职业站一排比武器
npx tsx scripts/shot.mjs --menu char             # Tab 菜单的人物页（bag / skill 同理）
npx tsx scripts/shot.mjs --mobs-near             # 三种怪各拉一只到身边
npx tsx scripts/shot.mjs --cls youxia --skill    # 走真实输入路径放一次技能
```

特效的一条铁律：**几何一律从 `CLASSES[cls]` 的 `AttackSpec` 现算，不写死任何
半径与射程**。改了 `shared/classes.ts` 的数值，射程环、爆炸圈、预警圈会自动跟着变。
俯视角下还多一条：世界里的圆在屏幕上必须画成椭圆（纵向压 0.6），
画成正圆就会跟实际判定范围对不上——而「画的就是判定框本身」正是这套特效的验收方式。
