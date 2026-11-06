# 10 设置与音频：三轮自我迭代

工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-10-20261106`。仅本地修改和提交，不切换分支、不访问远端、不修改其它任务文件；依赖复用主仓库 `node_modules` 软链。

## 第 1 轮：音频不可用与恢复失败不阻断游戏

- 执行子任务：`round1_audio_availability`；本轮为产品缺陷修复，不是纯测试审计。
- 调用依据：`client/main.ts` 的表单提交处理器先 `sfx.resume()` 再 `start(nickname, cls)`，同步音频异常会直接阻止入场；`client/scenes/GameScene.ts` 与 `client/ui/Menu.ts` 直接调用 `sfx.play(...)`，没有外围音频异常边界。原 `ensure()` 直接访问 `window`、构造 context，并在噪声缓冲初始化前缓存 context；原 `resume()` 没有处理同步异常或 Promise 拒绝。
- 失败回归先行：新增 `tests/sfxRuntime.test.ts`，使用轻量 Web Audio 适配替身，不引入 DOM 模拟依赖。先运行 `npx vitest run --maxWorkers=1 tests/sfxRuntime.test.ts`，退出码 1：`Test Files 1 failed (1)`、`Tests 5 failed | 3 passed (8)`。真实失败为 `window is not defined`、`audio unavailable`、`buffer unavailable`、`resume denied`，以及拒绝 Promise 的 `catch` 调用数为 0；后三个通过用例确认了无 Web Audio、webkit 回退、已运行 context 的现有行为。
- 最小修复：`ensure()` 缺少浏览器时返回空；构造和初始化失败时安全降级、关闭已创建的 context，并只在全部初始化成功后缓存资源。`resume()` 保持 `void` 签名，处理同步异常与 Promise 拒绝，失败后允许下一次用户手势重试；音色、音量默认值和玩法未调整。
- 绿色验证：`npx vitest run --maxWorkers=1 tests/sfxRuntime.test.ts tests/sfx.test.ts`，退出码 0：`Test Files 2 passed (2)`、`Tests 21 passed (21)`；`git diff --check` 退出码 0。本轮新增 8 个用例，其中 5 个捕捉真实失败，3 个确认既有兼容行为。
- 本轮文件：`client/audio/sfx.ts`、`tests/sfxRuntime.test.ts`、本日志。子任务不提交，由负责人审查、重跑和本地提交。
- 验证边界：Node 下替身验证异常传播和恢复调用；未做真实浏览器音频设备播放、权限或听感验证。音频节点播放后的连接释放留给后续独立轮次。
- 负责人复核：检查入场调用链、完整初始化后缓存与失败清理顺序；重跑 `npx vitest run --maxWorkers=1 tests/sfxRuntime.test.ts tests/sfx.test.ts tests/settings.test.ts`，3 文件、30 用例通过；`npm run typecheck` 与 `git diff --check` 均退出码 0。

## 第 2 轮：声部结束后显式释放连接

- 执行子任务：`round2_audio_cleanup`；本轮改进产品代码中的节点连接收尾，不是纯测试审计。
- 调用与审计依据：`client/scenes/GameScene.ts` 的命中、拾取、技能、采集事件以及 `client/ui/Menu.ts` 的界面反馈会反复调用 `sfx.play(...)`。`voice()` 已对振荡器与缓冲声源安排 `stop(t0 + dur)`，但没有结束回调或 `disconnect()`；纯音的声源/包络与噪声的声源/滤波器/包络均缺少显式连接收尾。可复现的是结束后未显式断开连接，未测量或声称真实浏览器持续内存泄漏。
- 失败回归先行：新增 `tests/sfxLifecycle.test.ts`，以轻量 Web Audio 适配替身的连接集合检查实际连接操作；先运行 `npx vitest run --maxWorkers=1 tests/sfxLifecycle.test.ts`，退出码 1：`Test Files 1 failed (1)`、`Tests 3 failed (3)`。纯音、噪声与延迟声部三个场景都在结束后断言连接数为 0 时收到 1，说明缺少结束释放。
- 最小修改：在噪声 `src.onended` 中断开声源、带通滤波器与该层包络；在纯音 `osc.onended` 中断开振荡器与该层包络。只释放已结束的声部，保留 master 与 destination 的连接和其它尚未结束的声部；没有改动音色、延迟、时长、音量与公开签名。
- 绿色验证：`npx vitest run --maxWorkers=1 tests/sfxLifecycle.test.ts tests/sfxRuntime.test.ts tests/sfx.test.ts`，退出码 0：`Test Files 3 passed (3)`、`Tests 24 passed (24)`；新增 3 个用例同时确认 ended 前仍连通、既有 stop 时刻、其它声部不被切断以及结束后还能继续播放。`npm run typecheck` 与 `git diff --check` 均退出码 0。
- 本轮文件：`client/audio/sfx.ts`、`tests/sfxLifecycle.test.ts`、本日志。子任务未提交，交负责人独立复核并本地提交。
- 第 1 轮复核：初始化完成后才缓存资源，失败路径会尝试关闭 context，并同时处理 close/resume 的同步异常与异步拒绝；未发现需扩展本轮范围的实质风险。第 1 轮拒绝用例采用 catch 注册断言，验证边界属于适配异常处理，没有替代真实设备授权测试。
- 验证边界：Node 替身只验证连接、调度和 ended 回调效果；真实浏览器 ended 事件投递、GC 与内存占用、设备播放和听感未验证。
- 负责人复核：检查结束回调逐层断开、master 与其它声部保留、声部延迟/停止调度不变；重跑 `npx vitest run --maxWorkers=1 tests/sfxLifecycle.test.ts tests/sfxRuntime.test.ts tests/sfx.test.ts tests/settings.test.ts`，4 文件、33 用例通过；`git diff --check` 退出码 0。
