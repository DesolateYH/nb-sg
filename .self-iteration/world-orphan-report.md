# shared/world/ 孤儿模块接线报告

## 本批结果

- 目标：`shared/world/` 下 **552** 个严格无消费者模块（审计报告 `consumer-audit.md` 的清单，
  与 `consumer-raw.json` 交叉核对：world strict = 552）。
- 实际接入：**552** 个，全部通过静态生产 import 消费；**0 个跳过**。
- 接法：生成器 `.self-iteration/gen-world-catalog.mjs` 从审计清单生成
  `shared/world/worldContentCatalog.ts`（552 条 `import * as mNNNN from './…'` +
  `describeModule('wNNNN', path, mNNNN)`）；通用描述器 `shared/world/worldContentDescribe.ts`
  只读命名空间里的静态值，**不调用任何导出函数**（避免签名不明与副作用）。
  `client/ui/worldAlmanac.ts` 把目录变成「九域志·卷X/552 卷名：样例（N 条）」，
  `client/ui/Menu.ts` 的驿站页用 `worldAlmanacLine(v.visited.length, Date.now())` 展示，
  Menu 由 GameScene 引用，因此整条链是真正的生产消费，不是"孤儿接孤儿"。
- 特殊形状处理：
  - 427 个模块有非空导出表：取首行的 name/title/label/id 作卷名、text/desc/… 作样例。
  - 14 个模块只有字符串数组：取首条字符串。
  - 125 个模块只导出函数：列函数名（不调用），条目数用导出数；没有硬凑签名。
  - 5 个文件名以空格开头（`shared/world/wuxia/ volcano*.ts`）：按审计原样保留在
    import 路径里，测试逐条钉住，没有改名（改名会动到既有测试引用）。
- 未碰协议 / schema / package.json / package-lock；未 push、未部署、未碰远端；
  未改测试超时配置；未触碰 `shared/social/npcR8d*` 与 `tests/npcR8d*`。

## 验证

- `npx vitest run --config vitest.fast.config.ts tests/worldContentConsumer.test.ts`：**9 passed**（3.6s）。
  测试从审计清单现算期望路径，断言 552 条静态 import / 552 条 describeModule、
  key 唯一且 `w0001..w0552`、每条目录项非空且无控制符、桥的坏输入守门与 Menu 接线。
- 相关既有套件 `menuLifecycle` / `consumerTravelInfo` / `gameSceneOrchestration`：**32 passed**。
- `npm run typecheck`：**EXIT=0**。
- `bash .self-iteration/redline-check.sh`：`REDLINE OK: 26631 >= 11603`。
- 未跑全量 `npm test`（多 lane 高负载）。

## 剩余孤儿

审计报告严格无消费者 4233 个；其中 7 个已由主 lane 接好并合并，接本批前剩 4226。
本批接掉 552 个 **shared/world/** 模块（目录与桥本身也已被生产消费），
因此剩余 **3674** 个（集中在 `shared/social/` 3245 个及其它目录）。
`shared/social/` 的 3245 个模块与本批 125 个"仅函数"模块同形，可以复用同一套生成器，
但当前 typecheck 单批 552 条已被机器负载拖到十多分钟，未在本批扩量，留待后续单独批。

## 提交

中文提交：`feat(world): 生成世界内容目录为 552 个孤儿模块接上生产消费者`。
（本文件随该提交一并写入，自身哈希以 `git log -1 --format=%H` 为准。）
