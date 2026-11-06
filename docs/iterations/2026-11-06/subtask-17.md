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

待执行。

## 第 3 轮

待执行。

## 最终验证与交付

待执行。
