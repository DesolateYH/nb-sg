# nb-sg 给 AI 的项目须知

## QQ三国 知识库（docs/kb-qqsg）

`docs/kb-qqsg/` 是 git submodule，指向私有仓库 `DesolateYH/kb-qqsg`。
里面是 AI 从官方论坛 / 官网 / B站 / 玩家群聊整理的《QQ三国》游戏知识：
术语大全、系统攻略（法连破甲、装备转移、升级经验、五铢经济、家园成本）、
物价参考、职业高阶技能与飞升天书、元神灵兽奥义、更新公告存档。

**什么时候查**：碰到 QQ三国 的玩法、术语、系统机制、职业技能、经济数值、
版本内容这类"原作是怎样的"问题时，先查这里，别直接联网重新考据。

**怎么查**（目录名是中文，用 rg 全文搜最快）：

```bash
rg -i '法连|破甲' docs/kb-qqsg          # 找机制
rg -l '奥义' docs/kb-qqsg                # 先定位文件再读
cat docs/kb-qqsg/README.md               # 18 个文件的分类索引
```

**可信度边界，两条不能混**：

1. 知识库是 **AI 整理的二手资料**，价格类数据还有时效性。可以拿来理解玩法、
   取术语和设计灵感。
2. **写进代码的数值仍然只认 `docs/superpowers/reference/qq-sanguo-official-data.md`**
   ——那份文档标了每条的可信度和官网出处，是本仓库唯一的数值出处。
   知识库和它冲突时以它为准；知识库里有它缺的数据，先把出处补进那份文档再用。

**新增知识**：改 `docs/kb-qqsg/` 里对应分类的文件，在 submodule 目录内
commit + push；价格类文档只追加新记录，不改历史数据。改完回到主仓库
`git add docs/kb-qqsg` 提交新的 submodule 指针。

新克隆仓库后知识库是空目录，跑 `git submodule update --init` 拉下来
（私有仓库，需要有权限的 SSH key）。

## 验证与并行迭代（2026-11-03 自我迭代沉淀）

- 单文件验证先跑 `npx vitest run tests/<name>.test.ts`：首次启动约 10 秒，
  热缓存后不到 1 秒。全量 `npx vitest run` 首次约 5 分钟、热缓存约 20 秒。
- 类型检查 `npm run typecheck`（`tsc --noEmit`），根目录 `vite.config.ts` 也在
  `include` 里，改客户端入口后必跑。
- 测试环境是 **node，不是 jsdom**：只有纯函数能直接单测。DOM / Phaser 层要靠
  `client/ui/*Layout.ts`、`client/render/*` 里的纯数据函数承载断言，画法本身
  只能靠代码审查与截图脚本 `scripts/shot.mjs`。
- 并行 worktree 里跑测试要把主仓库的 `node_modules` 软链进去（worktree 不共享）；
  端口类用例一律用 `startServer(0, ':memory:')`，不要碰仓库根的 `sg.db`。
- 全量并行跑时偶发 1–2 个与改动无关的失败（例如 `tests/sfx.test.ts` 在扫描源码
  时撞上并行 IO）。判定前先单文件复跑；单文件全绿且第二次全量全绿就不算回归。
- 提交信息用中文，格式 `type(scope): 一句话说清为什么`；一个提交只做一件事。
