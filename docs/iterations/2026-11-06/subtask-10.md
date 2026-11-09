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

## 第 3 轮：设置存储故障场景审计与测试强化

- 执行子任务：`round3_settings_resilience`；本轮明确为**审计/测试强化，未修复产品代码**。审计未发现有安全修复空间的设置存储缺陷，不制造失败或调整既有行为。
- 调用与审计依据：`client/main.ts` 入场前通过 `loadSettings().volume` 设置音量；`client/ui/Menu.ts` 在实例字段初始化时读取设置，`patch()` 先更新内存设置再调用 `saveSettings()`、通知设置接收方并刷新界面。设置存储适配函数的完整 `try/catch` 已覆盖 localStorage 对象访问、getItem/setItem 和序列化；`parseSettings()` 已逐字段处理坏档与旧档，所以存储失败不会从这两个适配函数向入场或菜单操作传播。
- 新增 13 个场景回归：localStorage 不可用、访问对象的 getter 抛 SecurityError、getItem 抛错、setItem 抛 QuotaExceededError/SecurityError 且原存档保留、失败后重新保存、静音与两个关闭选项正常存取、坏 JSON/缺震动字段旧档/错误字段类型/非有限音量，以及默认返回对象隔离。测试只使用 Node 内存存储替身与全局属性替身，逐用例恢复全局状态，没有引入 DOM 模拟或依赖。
- 真实首次结果（没有红阶段）：保持 `client/ui/settings.ts` 不变，运行 `npx vitest run --maxWorkers=1 tests/settings.test.ts`，退出码 0：`Test Files 1 passed (1)`、`Tests 22 passed (22)`；原 9 个用例加新增 13 个用例均通过，确认候选行为已经正确。
- 联合验证：`npx vitest run --maxWorkers=1 tests/settings.test.ts tests/sfxRuntime.test.ts tests/sfxLifecycle.test.ts tests/sfx.test.ts`，退出码 0：`Test Files 4 passed (4)`、`Tests 46 passed (46)`。`npm run typecheck` 与 `git diff --check` 均退出码 0。
- 本轮文件：`tests/settings.test.ts`、本日志；产品文件及共享测试基建未修改，子任务未提交。
- 前两轮只读复核：初始化成功后才发布缓存，失败清理与 resume 拒绝均有异常边界；结束回调按声部断开连接，不触碰 master 或其它声部。结合现有回归未发现实质回归风险；拒绝处理用例验证 catch 注册，结束用例主动投递替身事件，均不等同真实设备授权或浏览器事件集成验证。
- 验证边界：确认设置适配函数对故障的行为与状态隔离，未启动 Phaser/真实菜单 DOM 或浏览器隐私模式，未验证真实 localStorage 配额、浏览器权限和音频设备播放。
- 负责人复核：逐项检查存储故障注入、原档保留、恢复后重试及全局状态还原；确认本轮仅补测试，没有伪造红阶段或修改设置产品代码。

## 最终验证与交付

- 恰好串行派出并完成三个子任务：`round1_audio_availability` → `round2_audio_cleanup` → `round3_settings_resilience`，每轮由负责人审查并本地提交；没有第四个子任务。
- 共新增 24 个用例：音频异常 8 个、声部收尾 3 个、设置存储审计 13 个。第 1 轮提交 `e44bd4e3e2abb8f677c4a7369a728269581d06c5`；第 2 轮提交 `acefcf11d8a5cd3cf947d138e4f6d1415949a1b0`；第 3 轮与本节一并提交，完整 SHA 在 worker_done 回报中提供。
- 负责人最终运行 `npx vitest run --maxWorkers=1 tests/settings.test.ts tests/sfx.test.ts tests/sfxRuntime.test.ts tests/sfxLifecycle.test.ts`，退出码 0：`Test Files 4 passed (4)`、`Tests 46 passed (46)`，耗时 24.32s。并行运行的 `npm run typecheck` 与 `git diff --check` 均退出码 0；本日志补齐后再次执行 `git diff --check`。
- 最终变更文件：`client/audio/sfx.ts`、`tests/settings.test.ts`、`tests/sfxRuntime.test.ts`、`tests/sfxLifecycle.test.ts`、`docs/iterations/2026-11-06/subtask-10.md`。`client/ui/settings.ts` 保持不变；无共享基建、类型、依赖清单或其它任务模块修改。
- 交付工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-10-20261106`；分支保持 `DesolateYH/iterate-10-20261106`。只使用本地提交，未访问远端、生产或部署；依赖仅通过被 Git 忽略的 `node_modules` 软链复用。
- 遗留验证边界：真实浏览器隐私/权限/配额策略、音频设备、ended 事件投递、GC/内存与听感未验证；本任务未跑全量测试，由协调会话集中运行。无已知本分支类型回归或范围外阻塞。

## 第 1 轮评审补充：通过产品手势入口完成音频恢复

- 评审发现并核验：`client/main.ts:87` 是产品唯一的显式 `sfx.resume()` 调用；`Menu.ts` 的点击只调用 `sfx.play('ui')`，技能/命中/拾取调用 `play()`，音量设置只调用 `setVolume()`。原第 1 轮测试手动第二次调用 `resume()`，仅证明 API 可重试，没有证明实际产品会重试；因此原“下一次手势仍可重试”的交付结论缺少调用链证据，本补充修复这一漏项。
- 本次是原第 1 轮的评审回修，由负责人直接执行，没有派出第四个子任务，没有修改其它任务拥有的 `main.ts` 或 `Menu.ts`。
- 先补真实失败回归：新增 `tests/sfxRecovery.test.ts`，通过 Node 的 `EventTarget` 驱动 **Sfx 自己注册的 document 手势入口**，首次入场 `resume()` 失败后不在测试中手动第二次调用它，再执行与菜单一致的 `sfx.play('ui')` 并断言声源确实启动。覆盖 pointerdown/touchend/keydown、反复拒绝、构造失败、同步恢复异常、静音后调节音量以及运行后再次 suspended。
- 红阶段：`npx vitest run --maxWorkers=1 tests/sfxRecovery.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 8 failed (8)`；核心失败是手势后 context 仍为 suspended、没有创建声源、没有注册恢复入口，构造失败后的非手势音效调用还会再次构造 context。加入连续 100 次 `play()` 的断言后重跑，仍是同一命令、8 个真实失败。
- 修复：Sfx 在初始化异常或 context suspended 时只注册一组 document 捕获监听（pointerdown/touchend/keydown），由后续鼠标/触屏/键盘手势在同步事件处理过程中调用恢复；忽略键盘长按 repeat。声音事件只负责确保等待手势，不自行重试恢复；初始化失败后也暂停非手势的重复构造。没有恢复轮询、计时器或额外依赖，公开签名不变。
- 资源与重复调用验证：恢复为 running 或发现 closed 后移除全部三个监听，保留单例 context/master；初始恢复 Promise 尚未结束时也保留入口，新的用户手势仍可发起恢复。连续 100 次音效不会增加 resume/构造调用或重复注册监听；拒绝后保留单组监听等待下一次手势，成功后再派发三个手势不会再次调用 resume。运行后再 suspended 的下一次声音事件会重新注册一组监听，并在下一次手势恢复后再次移除。
- 绿阶段与最终验证：`npx vitest run --maxWorkers=1 tests/sfxRecovery.test.ts tests/sfxRuntime.test.ts tests/sfxLifecycle.test.ts tests/sfx.test.ts tests/settings.test.ts`，退出码 0，`Test Files 5 passed (5)`、`Tests 54 passed (54)`，耗时 1.78s；`npm run typecheck`、`git diff --check` 均退出码 0。本次新增 8 个用例，整个任务累计新增 32 个；原三轮第 3 轮提交为 `b46084fce22a4cf5f2baf33ee0da06557312ba07`，本补充另作一个本地修复提交。
- 本次变更仅 `client/audio/sfx.ts`、`tests/sfxRecovery.test.ts`、本日志。事件替身验证的是产品入口、恢复编排、实际声源调度及监听清理；仍未声称真实浏览器用户激活策略、物理设备播放、听感或内存测量已完成。

## 第 1 轮第二次评审补充：游戏键在 Keys 守卫前恢复音频

- 协调会话真实浏览器评审发现：Keys 在 window capture 调用 `stopImmediatePropagation()`，技能键、Tab、Enter 无法到达 Sfx 的 document capture 恢复监听。原单独 EventTarget 测试没有实际 Keys，漏掉传播阻断；即使把音频监听改到 window，Keys 先挂载、音频后挂起时仍存在注册顺序问题。
- 基线核验：当前 worktree 原 HEAD 为 `235eab0`，本地集成分支已将它合入为 `3d4d1add6c20cbccfc0c85a0758a098ba3188d65`，并含任务 08 焦点/重复绑定修复和任务 20 销毁修复。先以 `git log --left-right --cherry-pick` 确认此前四个提交均已覆盖，再在原分支 rebase 到该本地集成版本；没有切换分支、访问远端或编辑其它 worktree。
- 本次由负责人直接完成原恢复问题的回修，没有新增第 4 个子任务；协调会话已明确授权必要的 `Keys.ts`、`GameScene.ts` 与专用测试扩展。
- 新增 `tests/keysAudioRecovery.test.ts`：使用实际 `GameScene` 构造出的 Keys、实际 Sfx 和原生 EventTarget，只替换 Phaser Scene 基类及 Web Audio 设备；全局 sfx.resume 委托给逐用例隔离的真实 Sfx 实例。Keys 先注册，后注册的恢复/观察监听会被其真实 `stopImmediatePropagation()` 阻断，既覆盖原问题，也覆盖“仅移动到同一 target 但注册较晚”仍然失败的顺序；此测试不声称模拟完整 DOM 父子传播。
- 真实红阶段：`npx vitest run --maxWorkers=1 tests/keysAudioRecovery.test.ts` 首版为 7 失败/1 通过；补齐未拦截按键的异步恢复约束后，退出码 1，`Test Files 1 failed (1)`、`Tests 7 failed | 2 passed (9)`。Digit1/Tab/Enter 在入场拒绝和已挂载后再次 suspended 两种顺序下均收到 resume 调用数 1、预期 2；重复绑定场景也未恢复。输入框放行和未拦截键两个原本正确场景保留，没有伪造失败。
- 最小修复：Keys 构造器新增可选 `onGesture` 回调，在 onDown 的输入框/UI/传播守卫之前对非 repeat 事件调用；GameScene 仅把 Keys 构造改为注入 `() => sfx.resume()`。输入适配层没有 import 音频，回调随现有 attach/detach 生命周期收发事件；不增加新的全局键盘监听。Sfx 删除 document keydown 恢复监听，仅保留可回收的 pointerdown/touchend，避免未拦截按键在异步恢复期间从两条路径重复 resume。
- 9 个新增回归还确认：被拦截键照常 preventDefault/保留一次按下边沿，后注册观察器确实收不到事件；输入框/UI 门禁不产生游戏操作但能恢复音频；同目标重复 attach 只回调一次，repeat 不触发恢复，detach 后不再调用；未拦截 KeyX 在异步恢复未完成时也仅发起一次恢复。原 `sfxRecovery` 的键盘场景改走真实 Keys，监听清理计数更新为两种指针手势。
- 保留其它任务修复：Keys 的 onUp 焦点释放、blur 清理、同目标幂等绑定、换目标卸载、detach 清队列均未改动；GameScene 的凭据 try/catch、shutdown 的 keys.detach/menu.destroy/chat.destroy 也未改动。没有修改 main.ts、Mouse、UI 控件或共享测试基建。
- 定向绿阶段：场景/键盘联合命令 `npx vitest run --maxWorkers=1 tests/keysAudioRecovery.test.ts tests/keys.test.ts tests/inputLifecycle.test.ts tests/gameSceneCredentials.test.ts` 为 4 文件、43 用例通过；音频联合命令 `npx vitest run --maxWorkers=1 tests/sfxRecovery.test.ts tests/sfxRuntime.test.ts tests/sfxLifecycle.test.ts tests/sfx.test.ts tests/keysAudioRecovery.test.ts` 为 5 文件、41 用例通过。
- 最终联合验证：`npx vitest run --maxWorkers=1 tests/keysAudioRecovery.test.ts tests/keys.test.ts tests/inputLifecycle.test.ts tests/inputGuard.test.ts tests/mouse.test.ts tests/sfxRecovery.test.ts tests/sfxRuntime.test.ts tests/sfxLifecycle.test.ts tests/sfx.test.ts tests/settings.test.ts tests/gameSceneCredentials.test.ts tests/chatBox.test.ts tests/menuLifecycle.test.ts`，退出码 0，`Test Files 13 passed (13)`、`Tests 130 passed (130)`，耗时 7.38s；`npm run typecheck`、`git diff --check` 均退出码 0。
- 本次变更为 `client/input/Keys.ts`、`client/scenes/GameScene.ts`、`client/audio/sfx.ts`、`tests/keysAudioRecovery.test.ts`、`tests/sfxRecovery.test.ts` 和本日志；新增本地提交，SHA 随 worker_done 回报。真实浏览器层级传播、用户激活和设备播放的最终集成验证由协调会话执行，本次没有重跑全量或访问远端/生产。
