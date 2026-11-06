# 09 触屏输入：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-09-20261106`
- 分支：`DesolateYH/iterate-09-20261106`；初始 `git status --short` 为空。
- 范围：`client/input/Touch.ts`、`client/ui/touchLayout.ts`、`tests/touchLayout.test.ts` 与触屏专用新测试；不改桌面输入、共享测试基建及其他任务文件。
- 依赖：原工作区未安装依赖，按授权软链 `node_modules -> /Users/ws.qiu/orca/projects/nb-sg/node_modules`，未安装或升级包。
- 执行方式：负责人显式串行派出三个原生 subtask；每轮先审计调用、真实运行失败回归、最小修复、定向验证，负责人复核后本地提交。
- 初始验证：`npx vitest run --maxWorkers=1 tests/touchLayout.test.ts`，退出码 0，1 文件、43 测试通过。

## 第 1 轮：多指摇杆归属

- 子任务：原生 `touch_round_1`，严格完成后才启动下一轮；子任务未提交，负责人审查与提交。
- 调用依据：`Touch.onDown` 对左半屏触点无条件覆盖 `stickId`；`GameScene.handleTouch` 每帧读取 `moveVec` 并续发移动命令。第二根左区手指会夺走主指原点，副指抬起后主指仍按着却无法移动。
- 实际修改：已有摇杆持有者时忽略额外摇杆触点；保留按钮多指输入、按下时角色锁定和鼠标过滤。主指松开后不自动提升仍按住的旧副指，新一次按下才获取控制。
- 专用测试：新增 `tests/touchInput.test.ts`，通过 Node `EventEmitter` 驱动真实 `Touch` 公共事件入口，无 Phaser runtime、DOM 或共享基建修改。
- 红：`npx vitest run --maxWorkers=1 tests/touchInput.test.ts`，退出 1，1 文件失败，**2 failed / 3 passed**；断言分别捕获副指重置 `stickPose`，以及主指松开后副指仍产生摇杆姿态。
- 绿：同命令退出 0，**1 文件、5 测试通过**；子任务 `git diff --check` 退出 0。
- 负责人复核：审查产品差异仅一条归属守卫与注释，审查全部 5 个输入测试；`npx vitest run --maxWorkers=1 tests/touchInput.test.ts tests/touchLayout.test.ts` 退出 0，**2 文件、48 测试通过**，`git diff --check` 退出 0。
- 变更文件：`client/input/Touch.ts`、`tests/touchInput.test.ts`、本日志。

## 第 2 轮：场景输入生命周期

待第 1 轮审查与提交后启动。

## 第 3 轮：有效安全区与取消触点审计

待第 2 轮审查与提交后启动。

## 最终验证与遗留边界

- 初始 `npm run typecheck` 退出 0。
- 本地测试验证输入适配层行为；浏览器原生事件投递与真机操作需由协调会话的集成验证补充。
