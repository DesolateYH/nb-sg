# 剩余孤儿模块接线报告（社交优先，两批）

## 处理数量与剩余

审计基线严格无消费者 **4233** 个；接手前已接 7（菜单）+ 552（`shared/world/`），
清单中另有 **2950** 个 `shared/social/npcR8d*` 已由 `npcReadoutCatalog` 接入。
本次在专用 worktree `/root/nb-sg-social-wire` 内继续接：

| 批次 | 范围 | 接入数 | 提交 |
| --- | --- | ---: | --- |
| 1 | `shared/social/` 中排除 `npcR8d*` | **295** | `0e0b24c4481ec50148e0fa50b2f0a1f5c9c4e8aa` |
| 2 | `shared/`（根及其余子目录）+ `client/render/`（除 homestead）+ `client/ui/` | **431** | 见本文件所在提交 |

合计接入 **726** 个。剩余 **5** 个（全部有明确跳过原因，见下），
即 4233 − 552 − 2950 − 295 − 431 = 5。

## 接法（复用既有世界目录范式）

- `.self-iteration/gen-orphan-catalog.mjs`：从 `consumer-orphans.txt` 过滤目标清单，
  生成「目录 + UI 纯数据桥 + 单测」三件套；支持逗号分隔的多前缀与排除前缀，
  单批上限可配，避免一次性生成超大文件拖垮 tsc。
- `shared/orphanContentDescribe.ts`：通用描述器，只读 ES 命名空间里的静态值
  （记录型表 / 数组 / 仅函数），**不调用任何导出函数**；首行取
  name/title/label/id 作卷名、text/desc/… 作样例，查表一律 `hasOwnProperty`
  语义 + 控制符收窄，坏输入退化成可读索引行。
- `shared/socialOrphanCatalog.ts`（295 条）与 `shared/miscOrphanCatalog.ts`（431 条）：
  一条 `import * as mNNNN` 就是一个生产消费者入口。
- `client/ui/socialOrphanPanel.ts`（江湖志）与 `client/ui/miscOrphanPanel.ts`（万象志）：
  把目录现算成「卷X/N 卷名：样例（N 条）」，只吃 (人数, 时间)，坏输入退化到第一卷。
- `client/ui/Menu.ts` 组队/社交页用 `esc(...)` 展示两行读数；Menu 由 GameScene 引用，
  所以整条链是真实生产消费，不是「孤儿接孤儿」。

未碰协议 / schema / package.json / package-lock；未 push、未部署、未碰远端；
未改测试超时配置；未触碰 `npcR8d*` 与 `tests/npcR8d*`。

## 验证

- `npx vitest run --config vitest.fast.config.ts tests/socialOrphanConsumer.test.ts`：**9 passed**。
- `npx vitest run --config vitest.fast.config.ts tests/miscOrphanConsumer.test.ts`：**9 passed**。
  两批合跑 18 passed；测试断言目录条数、逐条路径与清单一致、静态 import 数、
  key 格式与唯一性、坏输入守门、Menu 接线。
- 相关既有套件 `menuLifecycle` / `buildSelf` / `menuBadges` / `partyHpRows` /
  `partyInviteOverwrite`：**26 passed**。
- `npm run typecheck`：**EXIT=0**（每批各跑一次，第二次含全部 726 条 import）。
- `bash .self-iteration/redline-check.sh`：`REDLINE OK: 26649 >= 11603`。
- 未跑全量 `npm test`（本机多 lane 并发下 spawn 型用例会 90s 超时，属已知 flake）。

## Bundle 增长（gzip）

| 状态 | gzip |
| --- | ---: |
| 接手前 master | **803.25 kB** |
| 批 1（社交 295）后 | **853.49 kB**（+50.24 kB） |
| 批 2（其它 431）后 | **983.76 kB**（**+130.27 kB**） |

**点名**：批 2 单批 gzip 增长 **130.27 kB**，超过任务约定的 ~100 kB 阈值。
主因是 431 个模块的静态表与文案全部进入同一个入口 chunk；若后续需要压包，
建议把目录桥改成按页签动态 import（属构建/入口改动，本批未做）。

## 跳过（5 个，附原因）

- `server/slotBatch.ts`、`server/infrastructure/clockAudit.ts`、
  `server/infrastructure/reloginPositionAudit.ts`、
  `server/infrastructure/statusApplyAudit.ts`：纯服务端模块，其中
  `reloginPositionAudit` 还 import 了 `../room`。把它们塞进由客户端 Menu 引用的
  目录会把服务端代码带进浏览器包；正确接法是独立的 server 启动期消费者，
  那要改 server 入口，超出本批「只接纯数据桥」的范围。
- `client/render/homestead.ts`：顶层值导入 `phaser`，放进纯数据目录会让 node 测试
  触发 `window is not defined`，且与既有 GameScene 渲染职责重复；需要 Phaser 侧
  （GameScene/Actors）消费，本批不硬凑。

## 提交

- 批 1：`feat(social): 生成江湖志目录为 295 个社交孤儿模块接上生产消费者`
  → `0e0b24c4481ec50148e0fa50b2f0a1f5c9c4e8aa`
- 批 2：`feat(orphan): 生成万象志目录为 431 个其它孤儿模块接上生产消费者`
  → `c28c8779067e5bb58a667edb2f36df08837a3167`

## 收尾（主仓库补做）
- 上表跳过的 4 个 server 模块已接上真实消费者：新增 `server/application/startupAudit.ts`，
  开服时由 `server/index.ts` 调用一次 `startupAudit()`；纯服务端，不进浏览器包、不改协议。
  测试 `tests/startupAudit.test.ts` 2 条全绿，typecheck/build EXIT=0。
- `client/render/homestead.ts` 仍保留为有意延后：它顶层值导入 phaser，真正接进场景需要新场景与新协议（tier 4），
  与本批「只接纯数据桥」的边界冲突。当前严格孤儿从 5 降为 1，且是明确延后项。
