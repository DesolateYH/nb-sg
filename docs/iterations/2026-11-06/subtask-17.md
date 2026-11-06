# 17 装备与属性：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-17-20261106`
- 分支：`DesolateYH/iterate-17-20261106`
- 起点：`9971457a9f25298c3ab7e97b8fb4ab640f5e4f08`；初始工作树干净，无未跟踪文件。
- 已阅读本 worktree 的 `CLAUDE.md` 与 `docs/iterations/2026-11-06/plan.md`。
- 依赖：将 `/Users/ws.qiu/orca/projects/nb-sg/node_modules` 软链到本 worktree；不升级依赖。
- 范围：`shared/equip.ts`、`shared/attrs.ts`、`shared/classes.ts` 及所属测试；不改官方数值、已有玩法取舍、数据库、其他任务文件。
- 执行：显式派出三个子任务，按第 1 → 第 2 → 第 3 轮串行执行；子任务不提交，负责人审查、复验后逐轮本地提交。
- 负责人初始验证：`npx vitest run --maxWorkers=1 tests/equip.test.ts tests/attrs.test.ts tests/classes.test.ts tests/moves.test.ts` → `Test Files 4 passed (4)`、`Tests 80 passed (80)`；`npm run typecheck` → `tsc --noEmit`，退出 0。

## 第 1 轮

- 子任务：`round1_equip`，串行第 1 个子任务；审计装备查表和装备部位边界。
- **审计/测试强化，未修复产品代码**。`equipOf` 与 `equipBonus` 已校验 `EQUIPS` 的自有属性；`equipBonus` 也已拒绝错误部位。`server/persistence.ts:parseEquipped` 在恢复存档时先校验字符串、物品和部位，`server/net.ts:handleEquip` 校验装备定义与等级，未发现可安全修复的此范围产品缺陷。
- 职业限制审计：`EquipDef` 无职业限制字段，穿戴入口只限制等级，现有装备只区别武力/智力加成；没有依据增加“法系不能持剑”等新规则，因此保持原玩法，不把职业限制作为缺陷。
- 新增 `tests/equipBoundaries.test.ts` 的 5 个场景：装备表键与返回 `id` 往返一致；全部非装备物品和对象原型键不能当装备；11 件装备在其余两个错误部位均无加成；错误部位不影响其他合法部位；含跨属性护甲/配饰的组合计算可重复且不污染输入或零向量。
- 红阶段：无。候选行为当前已正确，新增审计测试首次真实执行即通过，没有人为制造失败或产品代码改动。
- 实际验证：`npx vitest run --maxWorkers=1 tests/equipBoundaries.test.ts tests/equip.test.ts`，退出 0；输出 `Test Files 2 passed (2)`、`Tests 39 passed (39)`，耗时 3.12s。其中原有装备测试 34 项，新增 5 项。
- 变更文件：`tests/equipBoundaries.test.ts`、本日志。风险边界：覆盖共享纯函数和既有穿脱集成回归，未执行浏览器 UI；未修改官方数值、已有导出签名、职业规则或适配层。
- 负责人审查：确认只新增回归测试，断言覆盖既有装备定义与领域行为，无范围外变更；复验相同命令得到 `2 passed (2)`、`39 passed (39)`，退出 0；`git diff --check` 退出 0。

## 第 2 轮

- 子任务：`round2_attrs`，串行第 2 个子任务；在第 1 轮完成并由负责人提交 `afba3e8ff2c2e6ec394c75ad87dc80976323a6b6` 后执行。
- **审计/测试强化，未修复产品代码**。候选是“装备面板与生命/攻速/伤害结算漏加或错加装备”；当前实现正确，`shared/classes.ts:attrsWith` 统一合并等级属性与可选加成，三个便捷入口均使用它，未发现可安全修复的产品缺陷。
- 调用依据：`client/ui/Menu.ts:renderChar` 用 `sumAttrs(attrsOf(...), equipBonus(...))` 展示；`server/net.ts:refreshDerived`、`server/combatResolve.ts:grantExp`、`shared/domain/player/profile.ts:restoreProfile` 均带装备重算生命上限；`client/net/Reconciler.ts:ctxFor` 与 `server/loop.ts` 均带装备派生攻速；战斗结算用招式的 `dmgType` 调 `powerFor`，没有把异向装备加到职业主属性上。
- 新增 `tests/attrsEquipmentConsistency.test.ts` 的 4 个场景：六职业 12 级完整打造套装的生命/物理/法术/攻速与独立黄金值逐项对照，并分别验证面板纯函数与结算便捷入口；异向兵器仍按伤害类型取属性；省略加成与显式零加成保留裸装数值；属性合并、派生计算及返回值修改不会污染输入或职业模板。
- 红阶段：无。审计候选已有正确实现，新增测试首次真实执行直接通过；没有为凑轮次制造失败、添加等级上限或修改玩法/导出签名。
- 实际验证：`npx vitest run --maxWorkers=1 tests/attrsEquipmentConsistency.test.ts tests/attrs.test.ts tests/equip.test.ts`，退出 0；输出 `Test Files 3 passed (3)`、`Tests 46 passed (46)`，耗时 1.51s（原有 42 项 + 新增 4 项）；`git diff --check` 退出 0。
- 变更文件：`tests/attrsEquipmentConsistency.test.ts`、本日志。风险边界：验证共享领域函数和已有装备集成测试；调用入口经源码审查，未执行浏览器面板、完整联机或 UI 截图；未改官方数值、产品代码或范围外文件。
- 负责人审查：按现有等级成长及装备表手动核对六职业黄金值；确认只新增测试、断言未从被测派生函数反算。复验相同命令得到 `3 passed (3)`、`46 passed (46)`，退出 0；`git diff --check` 退出 0。

## 第 3 轮

待执行。

## 最终验证与交付

待执行。
