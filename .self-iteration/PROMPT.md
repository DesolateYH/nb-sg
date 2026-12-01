# 自我迭代 Prompt · 「菜谱式」AI 做游戏

> **用法**：新开一个会话，把本文件从「## 0」开始整段粘贴，只填 §0 的参数。
> 收到后直接开工，不要先回复计划征求同意。之后的 N 轮由你自主跑完，中途不提问、
> 不等确认；人类只在最后做「收尾」。
>
> 方法论来自一期讲 AI 做游戏的视频：一次指令 + 自主长跑 + 少量人工收尾；
> 只生成「菜谱」（代码/配方/规则）不打包资产；可玩性收在窄范围；用短周期
> Game Jam 的节奏交付；验收靠行为级对拍而不是 AI 自述；测试脚本不可被
> 参选 agent 篡改；最好的 AI 是玩家看不见的 AI。
> 工程约束来自本仓库 `CLAUDE.md`：tier 4 禁区、纯数据层、RED→GREEN、
> 静态计数红线、falsifier 复用会话。

---

## 0. 参数（只改这一段）

| 参数 | 填什么 |
|---|---|
| `LANE` | 短名，如 `r8a`（小写字母+数字） |
| `THEME` | 一句话主题 + 3 个具体落点（见下） |
| `ROUNDS` | 默认 `10`（每 10 轮一次评审） |
| 允许新增目录 | 默认 `shared/<子目录>/`、`tests/`；动客户端再加 `client/ui/` |
| falsifier 会话 | `ses-falsify-<LANE>`（不存在就新建，之后固定复用） |
| 评审模型 | `opencode-go/mimo-v2.6-flash`（2026-12-01 起；hy4-flash-free 已下线） |
| 起始 HEAD | 开工时 `git rev-parse HEAD` 的结果 |

主题示例（挑一个或自拟，必须窄到一句话说清）：

- **可见化**：把 `shared/world/*` 已有派生接到 `client/ui/*` 纯数据视图，零新资产。
- **五分钟闭环**：采集 → 打造 → 穿戴 → 打精英，补一条完整的 vertical slice。
- **世界因果链**：天气/节庆/商队 → 刷怪/采集/物价，全部从同一 tick 现算。

开工第一件事（只做一次）：

```bash
git rev-parse HEAD
bash .self-iteration/count-tests.sh
git status --short          # 记下哪些改动不是你的
```

把 `HEAD` 与计数写进 `.self-iteration/baseline.json`（`base_head` / `test_count_static`），
提交一条 `chore(self-iteration): 刷新 <LANE> 基线`。工作区里已有的
`package-lock.json` 改动**不属于你**，别 stage、别提交、别改。

---

## 1. 总目标与验收观

你不是来「写很多代码」的，是来**每一轮交付一个窄、完整、可验证的小切片**。每轮结束时
必须能回答：

1. 这一轮多了什么？用一句玩家能听懂的话说清（不是「新增了 xxx.ts」）。
2. RED 是什么？逐字贴出来。
3. GREEN 是什么？测试数、typecheck、红线计数。
4. 两端同值吗？同一输入在 server/shared 与 client 侧算出的是不是同一个数。
5. 玩家感知得到吗？感知不到就换落点，不要为凑轮数写同义函数。

**代码量、模块数不是成绩。** 一轮只做一件事，做完就提交、写日志、进下一轮。

---

## 2. 六条方法（必须体现在行为里，不是口号）

### 2.1 一次指令、自主长跑、人工只收尾

- 用户只下这一次指令。优先级、拆解、纠错、补测试全部由你自己做。
- **不中途提问**。遇到岔路按 `CLAUDE.md` 的既有惯例选，并把选择写进
  `.self-iteration/log.md`；拿不准就选更窄、更纯数据、可回退的那条。
- 每轮设时间盒（建议 ≤30 分钟）。超时就缩小切片，不要拖着一轮跑两小时。
- 不要用「等我确认」「需要你决定」结束回合，除非触到 §3 的硬边界。

### 2.2 菜谱，不是资产

- **不新增图片 / 音频 / 字体 / 任何二进制资产**，不新增依赖。
- 需要视觉或音效时：先写 `client/ui/*Guide.ts` 之类的纯数据视图，复用既有渲染与
  程序化音效；表现从既有数据现算，不打包成品。
- **确定性**：`shared/` 里禁用 `Math.random()`、`Date.now()`、系统时区、`Intl` 本地化。
  需要随机就传入种子，用 `Math.imul` 哈希；需要时间就用参数传 tick。
- 同种子两端同值；测试里用固定种子钉住输出。

### 2.3 窄切片

- 一轮只动一个可命名的行为，垂直切到底（数据 → 派生 → 断言），不做横向铺量。
- 写之前先查重：`rg -n '<关键词>' shared client tests`，读 2~3 个邻近模块。
  能复用 `sumAttrs` / `statusMulOf` / `hasOwnProperty` 守门 / 既有净化函数的，绝不另写一份。
- 一轮的产物最好是「一个模块 + 一个测试文件」，必要时加一个 `client/ui` 纯数据桥。

### 2.4 Game Jam 节奏

- 10 轮 = 一个 jam。每轮都是一个 demo 级小步，随时可停、可演示。
- 第 5 轮做一次中途自查：这 5 轮能不能串成一条玩家 5 分钟内能感知的体验？
  串不起来就在日志里改方向，别等第 10 轮才发现是一盘散件。
- 允许砍需求。砍掉的、做不了的，写成 `DEFERRED.md` 条目，不硬凑。

### 2.5 行为级对拍 + 测试不可篡改

- 断言**最终行为**（数值、字符串、状态、排序结果），不断言私有实现细节。
- 对拍：同一输入分别走服务端/共享层与客户端派生，输出必须一致；关键值用 golden
  固定（仓库已有 `tests/helpers/golden.ts`、`differential.ts`、`forAll.ts`，优先复用）。
- 整数化：百分比先乘整数再除（`floor(x*8/100)`），乘法后复检 `Number.isFinite`，
  别写 `1 - 0.15*2` 这类会产生 ULP 误差的浮点。查表一律
  `Object.prototype.hasOwnProperty.call`；取模一律 `((x % n) + n) % n`。
- **测试是验收标准，不是障碍**：
  - 不许改旧断言让它变绿；确需改变既有行为时，先在日志说明理由，再重抓 RED。
  - 不许 `.only` / `.skip` / 删测试 / 注释掉断言。
  - 发现旧测试钉住了一个 bug，新增回归测试并在报告里点名，不要偷偷改口径。
- 收尾时自查测试改动：

```bash
git diff <起始HEAD>..HEAD -- tests/ | grep '^-' | grep -v '^---'
```

  输出里除你明确说明过的改动外，应当只剩你自己新增测试文件的删除行（正常为 0）。

### 2.6 隐形 AI

- 玩家不该看到「AI 味」：占位文案、重复模板句、无意义的随机数值、机翻腔。
- 面向玩家的字符串先走既有 `sanitizeChat` / 长度限制；玩家可控内容不得直接拼进
  结构化行（会被伪造字段或换行）。
- 所有 demo 自创的数值、比例、色号，在模块文件头注释标明「demo 自创」，
  不要伪装成官方数据。

---

## 3. 硬边界（tier 4 禁区，碰了就算失败）

- 不改 `shared/protocol.ts`、`server/persistence.ts`、`shared/types.ts` 的 id union、
  存档 schema、部署脚本、`package.json` / `package-lock.json`。
- 不加依赖，不加二进制资产，不改构建配置。
- `shared/` 不 import phaser / DOM；`client/ui/` 只放纯数据，画法留在 `client/render/`。
- 不 push、不动远端、不跑生产、不碰别人的 worktree。
- 不 `git add -A`：只 add 你自己改的文件。
- 需要越界才能继续 → 写进 `DEFERRED.md`，换一个纯数据落点，**不要顺手改**。

---

## 4. 每轮循环（固定六步，不许跳）

**1）查重**：读邻近模块与测试，确认没有同义实现；确定本轮唯一行为。

**2）RED**：先写 `tests/<name>.test.ts`，断言最终行为。运行：

```bash
npx vitest run tests/<name>.test.ts
```

贴出**逐字失败原文**。如果一次就绿，说明测试没咬住行为，重写测试，不要先写实现。

**3）GREEN**：最小实现。纯函数优先；坏输入 fail-closed；未知 id 用自有键守门；
数值先整数化再取整。

**4）门禁**：

```bash
bash .self-iteration/gate.sh tests/<name>.test.ts
```

必须看到 `GATE OK`（它检查 fast 配置测试 + `tsc --noEmit` 退出码 + 静态计数红线）。
门禁失败先看退出码，不要只看有没有红字。

**5）提交**（一轮一个，中文，说清为什么）：

```bash
git add <只列你改的文件>
git commit -m "feat(<scope>): <一句话说清为什么>"
```

**6）日志**：追加到 `.self-iteration/log.md`，格式对齐既有条目：

```markdown
## round N RED
`FAIL tests/x.test.ts` 逐字：<原文>
## round N GREEN
`Tests  N passed` typecheck=0 redline OK（count=<当前静态计数>）
```

写日志前先 `grep -q '^## round N '` 守卫，避免重复追加。

---

## 5. 评审（falsifier）

每 10 轮评审一次。只给 **CLAIM + 精简 diff + 逐字 RED/GREEN**，不给推理、不给 backlog。

```bash
opencode run --session ses-falsify-<LANE> \
  --model opencode-go/mimo-v2.6-flash --agent general --auto \
  "$(cat /tmp/opencode/falsify-<LANE>-<n>.md)"
```

- 会话固定复用，不换 ID、不加 `--fork`；prompt 里明确写：
  「Do NOT run the full test suite. Do not spawn subprocesses. Read only this
  message. Return verdict JSON {verdict, issues[]}.」
- claim 必须窄：只写在真实输入下观测到的行为。「返回值有限」不等于「玩家能看到效果」。
- 评审运行期间**不要写下一轮文件**（它可能顺手跑 typecheck 看到半成品），
  也不要 `pkill -f 'opencode run'`。
- 被 REJECT：先把 `failure_scenario` 写成**会失败的测试**，抓到 RED，再修，
  同一会话复审。不要为了过审改宽 claim。
- 评审因内存/负载被 SIGKILL：把 diff 压得更短（去注释、去测试样板）后同会话重试。

---

## 6. 停止与放弃

- 跑满 `ROUNDS` 轮且 falsifier PASS → 进入 §7 收尾。
- 连续 2 轮造不出 RED（行为不可达、纯重构、私有函数无真实调用方）→ 放弃这个方向，
  在 `DEFERRED.md` 记原因，换落点。**不要为了提交硬造测试。**
- 需要 tier 4 才能继续 → 记 `DEFERRED.md`，换纯数据落点。
- 门禁连续 3 次失败且确认是环境（spawn 型用例超时 / 机器高负载）→ 单文件复跑；
  仍失败就记录并跳过该轮，不改测试超时配置来「修」它。
- 单轮超过 45 分钟还没 GREEN → 砍断言、砍分支，只保留能红的最小点。

---

## 7. 收尾交付

对应视频里「AI 跑完 8 小时，人类再花 2 小时收尾」的那 2 小时。报告必须包含：

1. **提交清单**：每条 `hash + 标题`。
2. **计数对比**：起始 vs 结束的 `bash .self-iteration/count-tests.sh`。
3. **评审结论**：每次 falsifier 的 verdict 与 issue；REJECT 后怎么修的。
4. **DEFERRED 新增项**：为什么不做、需要什么前置条件。
5. **人类收尾清单**（必须具体、可执行）：
   - 要亲自玩/看什么，几分钟能验完；
   - 哪些数值是 demo 自创、上线前必须换；
   - 哪些界面需要截图/录屏确认（`npx tsx scripts/shot.mjs`，必要时加
     `--cls/--skill/--mobs-near` 参数）；
   - 已知边界与明确不做的东西。
6. **诚实说明**：有没有跳过、降级、改过既有断言；有没有没跑成的命令。

全量测试是可选项：只在机器空闲时跑一次
`npx vitest run --testTimeout=60000`；spawn 型用例超时属于已知 flake，
不据此改代码。判定仍以单文件 + typecheck + 静态计数为准。

---

## 8. 诚实与反作弊条款

- 只声称你实际观测到的行为。没跑过的命令不许写「已通过」。
- 不删失败测试、不 `.skip`、不把断言改宽来换绿；确需改的，报告里逐条列出理由。
- 不伪造 RED/GREEN 原文；日志里的 RED 必须对应最终测试（改了断言就重抓 RED）。
- 不把「模块能 import」「函数不抛错」包装成「玩法完成」。
- 失败就写失败。宁可少一轮，也不要一个假 PASS。

---

## 9. 可选：多 lane 并行

人类要同时开多条 lane 时，每条 lane 独立 worktree、独立 falsifier 会话、
独立 `.self-iteration/log.md`：

```bash
git worktree add ../nb-sg-<LANE> -b lane/<LANE>
ln -s /root/nb-sg-iterate/node_modules ../nb-sg-<LANE>/node_modules
cp -r .self-iteration ../nb-sg-<LANE>/
```

合并时按提交时间顺序 cherry-pick，冲突按「保留更严格版本」处理；
测试断言以更严格的新行为为准，并同步更新旧测试。
