# 09 触屏输入：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-09-20261106`
- 分支：`DesolateYH/iterate-09-20261106`；初始 `git status --short` 为空。
- 起始提交：`9971457a9f25298c3ab7e97b8fb4ab640f5e4f08`。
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
- 本地提交：`78cce00ccd57985ee55a6f6f083b17627a3cadf6`，`fix(touch): 防止多指抢占正在使用的摇杆`。

## 第 2 轮：场景输入生命周期

- 子任务：第 1 轮审查并提交后串行启动原生 `touch_round_2`，子任务未提交。
- 调用依据：`GameScene.create` 中 `touch.attach(this)`，场景 `SHUTDOWN` 中 `touch.detach(this)`；旧 `detach` 只解绑事件，未清理已按住摇杆、队列及上一场景排版。
- 实际修改：`detach` 清空 `roles`、`stickId`、`edges`、`taps` 与 `layout`；`seen` 表示已经识别到触屏设备，按原语义保留。输入编排仍由 `GameScene` 消费，不引入玩法规则。
- 新增 5 个生命周期回归：场景退出后方向与姿态归零、未消费按钮清空、轻点队列清空、旧排版失效、旧场景解绑与同一实例重进恢复正常输入。
- 红：`npx vitest run --maxWorkers=1 tests/touchInput.test.ts`，退出 1，**5 failed / 5 passed**；依次捕获旧移动向量、旧攻击边沿、旧战场落点、旧排版命中和重进残留方向。
- 绿：同命令退出 0，**1 文件、10 测试通过**；子任务 `git diff --check` 退出 0。
- 负责人复核：已审查全部差异及同一实例重进路径；`npx vitest run --maxWorkers=1 tests/touchInput.test.ts tests/touchLayout.test.ts` 退出 0，**2 文件、53 测试通过**，`git diff --check` 退出 0。
- 变更文件：`client/input/Touch.ts`、`tests/touchInput.test.ts`、本日志。
- 本地提交：`a645edefc052d3fe6077833ac1ab0e19d1afb712`，`fix(touch): 场景退出时清理残留的输入意图`。

## 第 3 轮：静止摇杆的垂直安全区

- 第 2 轮审查与提交后已串行启动原生子任务 `touch_round_3`；没有启动第 4 个子任务。
- 负责人预审：现有布局仅按安全区宽度限制摇杆半径，`y` 固定为 `bottom - 130*s`。只读计算 `844×150` 无安全区时摇杆上缘为 `-8.1`；`844×180`、上 47 下 34 时安全区从 `y=47` 起，但摇杆上缘为 `-12.1`；`844×150`、上下各 60 时有效高度 30，摇杆上缘为 `-68.1`。
- 调用依据：`TouchControls.relayout` 每帧使用视口和安全区生成布局，`draw` 未按住时直接画在 `layout.stick`；软键盘、分屏和旋转会改变可用高度。此次仅处理静止摇杆的越界，保留既有浮动摇杆原点语义。
- 红：先新增 3 个有效安全区越界回归与 1 个普通设备固定坐标回归；`npx vitest run --maxWorkers=1 tests/touchLayout.test.ts` 退出 1，**3 failed / 44 passed**，三处真实失败均为上缘越界（`-8.1 < 0`、`-12.1 < 47`、`-68.1 < 60`）。
- 实际修改：静止摇杆半径同时限制为安全区宽度和高度的一半；纵坐标夹入 `[safe.y + r, bottom - r]`。三个常见设备（390×844、844×390、820×1180）的固定位置与半径回归通过。
- 中间验证：联合测试首次 **1 failed / 59 passed**，只因 `94.6 - 47.6` 得到 `46.99999999999999`，几何边界断言产生舍入误报；改为等价的中心合法区间比较，没有追加产品改动。
- 负责人复核调整后的回归有效性：临时恢复第 2 轮已提交的旧 `touchLayout.ts`，运行 `npx vitest run --maxWorkers=1 tests/touchLayout.test.ts`，真实退出 1，**3 failed / 44 passed**；中心值分别为 `39.5 < 47.6`、`35.5 < 94.6`、`-20.5 < 107.6`。随后恢复本轮修复，再进行最终验证。
- 绿：子任务 `npx vitest run --maxWorkers=1 tests/touchLayout.test.ts tests/touchInput.test.ts` 退出 0，**2 文件、60 测试通过**，`git diff --check` 退出 0。
- 取消触点部分为**审计/测试强化，未修复产品代码**：本地 Phaser 3.90 的 `InputManager.onTouchCancel` 传入 `TOUCH_CANCEL`，`InputPlugin` 经 `processUpEvents` 发出 `pointerup` 或 `pointerupoutside`；`Pointer.touchcancel` 保持 `wasTouch=true` 并设 `wasCanceled=true`。现有 `Touch` 已监听两种抬起，无需新增事件。
- 新增取消场景 3 个：两种取消抬起都释放主指并允许新指获取；取消副指不影响主指继续推摇杆。按钮按下即产生意图的既有规则不变。
- 变更文件：`client/ui/touchLayout.ts`、`tests/touchLayout.test.ts`、`tests/touchInput.test.ts`、本日志；本轮对应包含本记录的第 3 个本地提交，SHA 随最终交付回报。

## 最终验证与遗留边界

- 初始 `npm run typecheck` 退出 0。
- 负责人最终独立验证：`npx vitest run --maxWorkers=1 tests/touchInput.test.ts tests/touchLayout.test.ts` 退出 0，**2 文件、60 测试通过**（18:19:59 本地时间，711ms）；其中输入测试 13 个、布局测试 47 个，共新增 **17** 个测试。
- 最终 `npm run typecheck` 退出 0；`git diff --check` 与 `git diff 9971457a9f25298c3ab7e97b8fb4ab640f5e4f08 --check` 均退出 0。
- 三个原生子任务按第 1 轮 → 第 2 轮 → 第 3 轮串行完成，均未提交；负责人逐轮审查、定向验证并本地提交，未发起第 4 个子任务。
- 最终文件所有权：仅 `client/input/Touch.ts`、`client/ui/touchLayout.ts`、`tests/touchInput.test.ts`、`tests/touchLayout.test.ts` 和本日志；没有改桌面输入、共享类型/测试基建、官方数值、地形或数据库 schema，没有访问远端/生产或部署。
- 保留边界：本地测试验证输入适配层与纯数据布局，未验证浏览器原生触摸投递和真机操作；极端高度的按钮重排、浮动摇杆拖动范围、重复 `attach` 调用不在本次修复范围，未改变这些既有行为。全量测试与构建由协调会话集中执行，本会话未运行。
