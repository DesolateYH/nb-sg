# Subtask 01：背包物品事务

范围：`server/inventory.ts`、`tests/inventory.test.ts`。不改官方数值、协议、存档或部署。

已读 `CLAUDE.md`、模块及原有用例，并检查 `server/net.ts` 的拾取、采集、商店、打造调用，以及 `shared/protocol.ts` 的数量校验。商店网络协议已要求 1..99 整数；下面修复的是领域事务函数自身的正整数件数契约，不把问题描述为当前网络入口可绕过协议的漏洞。没有引入未知物品、损坏存档或超大数的额外兜底。

## 第 1 轮：入包必须是正整数，货币也遵守同一规则

- 实际问题：`addItem` 的五铢分支先于原有非正数判断，因此负数可扣钱、零数也报成功；普通堆叠物接受分数，不可堆叠物的循环把 1.5 件放成 2 件。
- 改动：在货币和物品分支之前统一校验正整数，更新返回值说明。增加 5 个回归用例，覆盖五铢 -2/0/1.5、竹笋 1.5、铁剑 1.5；每个用例验证失败时钱袋和背包均不变。
- 红：`npx vitest run tests/inventory.test.ts -t '入包数量'`，退出码 1，5 failed / 17 skipped；均因实际返回 true、预期 false 失败。
- 绿：`npx vitest run tests/inventory.test.ts`，退出码 0，22 passed。

## 第 2 轮：按格扣除不能反向增发或拆成半件

- 实际问题：`consumeSlot` 只比较库存是否小于 n，n 为 -2 时会把扣除变成增发，n 为 1.5 时会留下分数库存，n 为 0 时误报已完成事务。商店卖出调用此领域操作，默认 n=1 也用于使用物品、穿戴。
- 改动：在读取/修改格子之前校验正整数 n。增加 -2/0/1.5 三个回归用例，每个用例都断言目标与旁边格子的库存保持原样。
- 红：`npx vitest run tests/inventory.test.ts -t '按格扣除数量'`，退出码 1，3 failed / 22 skipped；均因实际返回 true、预期 false 失败。
- 绿：`npx vitest run tests/inventory.test.ts tests/shop.test.ts tests/equip.test.ts tests/consumables.test.ts`，退出码 0，实际匹配 3 文件 / 84 passed（仓库无 `consumables.test.ts`；最后一轮使用现存文件名重新联合验证）。

## 第 3 轮：跨格扣除在事务预检时拒绝无效件数

- 实际问题：`consumeItem` 的库存预检只检查是否够用，负数/零会跳过循环却返回成功；跨格扣除 2.5 件会先清空末格，再从前格扣半件，破坏材料不可分割的不变量。该函数是打造的材料扣减出口。
- 改动：在总量预检及跨格变更前校验正整数 n。增加 -2/0/2.5 三个回归用例，同时覆盖两格目标材料和中间无关物品的原子不变性。
- 红：`npx vitest run tests/inventory.test.ts -t '按物品扣除数量'`，退出码 1，3 failed / 25 skipped；均因实际返回 true、预期 false 失败。
- 绿：`npx vitest run tests/inventory.test.ts tests/shop.test.ts tests/equip.test.ts tests/server.useitem.test.ts tests/craft.test.ts tests/gather.test.ts`，退出码 0，6 文件 / 144 passed。

## 最终结果与边界

- 生产代码只在三个领域事务的变更前各加一条正整数校验，并更正契约注释；没有新增抽象、改参数形式或改动资源标识。
- 新增 11 个回归用例，背包文件从 17 增至 28 个用例；三轮均真实执行红/绿验证。
- 最终联合验证 6 文件 / 144 用例通过；未运行全量测试，由父任务集中验证。
- 当前所有网络商店调用已由协议校验，掉落/配方/采集正常生成正整数；这些修复确保领域出口本身的一致性，不声称线上已存在可利用入口。
- 遗留：打造“先加成品再扣材料”在满包但材料本可腾格时仍拒绝，属于 `server/net.ts` 的事务编排，超出本子任务文件权限，未改。
