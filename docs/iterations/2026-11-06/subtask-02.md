# Subtask 02：角色存档恢复

范围：SQLite 存档解析与玩家恢复；不改数据库 schema、官方数值及正常存档值。沿用 `iterate/2026-11-06-20x3`，不提交、不访问生产。

## 第 1 轮：拒绝无法精确消耗的堆叠数量

- 现象与根因：`parseInventory` 只用 `Number.isInteger`，`1e100` 也被当成合法整数恢复；`server/inventory.ts` 的扣减执行 `count -= n`，这类数量减一可能保持不变，药品无法耗尽。
- 最小改动：在不可堆叠装备夹回一件之后，要求最终数量满足 `Number.isSafeInteger`。丢弃损坏堆叠，保留其他格、安全整数堆叠及可修复的装备，不设自创数量上限。
- 红：`npx vitest run tests/persistence.test.ts`，21 测试，2 失败 / 19 通过；两个超大堆叠均被错误保留。
- 绿：同命令，21 / 21 通过。新增 3 个用例，含安全整数边界与装备保留回归。
- 风险：只改变超过 JS 安全整数范围的损坏堆叠；未尝试修复本来已丢失精度的数量。

## 第 2 轮：阻止坏进度进入领域状态

- 现象与根因：`Store.load` 与 `restoreProfile` 原样传递数值列。内存 SQLite 往返用例证实 `INTEGER` 可存 `Infinity`；恢复后的无限经验会进入 `server/combatResolve.ts` 的经验升级 `while`，无法在正常游戏时间内收敛。负等级、分数经验、非法货币也会污染状态。
- 最小改动：在玩家领域的恢复入口逐字段判断安全整数；等级须至少为 1，否则回退 1；经验与五铢须非负，否则回退 0。保持其他进度和所有合法安全整数，不调整等级或货币上限，不改仓储/方法签名。
- 红：`npx vitest run tests/profileRestore.test.ts`，23 测试，12 失败 / 11 通过；包括真实内存 SQLite 往返，恢复出 `[-2, Infinity, -9]`。
- 绿：`npx vitest run tests/persistence.test.ts tests/profileRestore.test.ts`，44 / 44 通过（21 + 23）。本轮新增 13 个用例，覆盖损坏数字、正常零值和安全整数上界。
- 风险：损坏的单个字段回退到新角色起点，无法推断其损坏前的真实值；不会把整份角色存档判空后丢弃有效背包与探索进度。

## 第 3 轮：坏生命不能恢复成 NaN 角色

- 现象与根因：真实旧版 SQLite 表的 `hp INTEGER NOT NULL` 仍接受非数字文本，读回后 `Math.min(saved.hp, maxHp)` 得到 NaN；`hp <= 0` 对 NaN 为 false，原有复活兜底失效。内存快照中的 NaN 也有相同问题。
- 最小改动：先确认 HP 是有限数值，再沿用原有上限夹取；损坏 HP 按重登复活处理为含装备的满血。正常伤势（包括小数）、零血复活与装备生命加成顺序保持。
- 红：`npx vitest run tests/profileRestore.test.ts tests/profileLegacyRestore.test.ts`，27 测试，2 失败 / 25 通过，分别复现带装备 NaN 和真实旧表文本 HP。
- 绿：`npx vitest run tests/persistence.test.ts tests/profileRestore.test.ts tests/profileLegacyRestore.test.ts tests/saveOnDisconnect.test.ts`，54 / 54 通过。本轮新增 4 个用例；自身三个存档测试文件为 48 个测试，连同断线保存回归为 54 个。
- 旧档兼容：新增临时 SQLite 文件夹测试，从缺少 equipped / bounty / stats / visited 列的真实旧表启动 Store，确认原始等级、经验、五铢、背包、受伤生命均保留，新增容器使用既有默认值；不连接仓库根 `sg.db`。
- 深拷贝审计：`profileOf` 与 `restoreProfile` 已分别复制 inventory 条目、equipped、bounty、stats、visited；当前条目内容均为原始值，没有需要增加递归拷贝的嵌套结构，沿用现有实现和回归用例。
- 并行验证说明：曾将 `tests/saveCoordinator.test.ts` 一并执行，73 测试里其新增预算轮转用例有 3 个失败，其余 70 个通过；该文件由其他任务并行修改，已报主 agent，本任务未修改。随后上述四文件定向运行全绿；全量与类型检查由主 agent 统一执行。
- 风险：损坏生命的真实伤势不可推断，使用既有重登复活规则恢复；没有新增数据库迁移或更改合法存档值。

最终改动：`server/persistence.ts`、`shared/domain/player/profile.ts`、`tests/persistence.test.ts`、`tests/profileRestore.test.ts`、新增 `tests/profileLegacyRestore.test.ts`，以及本记录。三轮共新增 20 个测试；`git diff --check` 在本任务已跟踪文件上通过。
