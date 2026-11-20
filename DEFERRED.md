# DEFERRED — LANE V/10（特效与打击感）

本轮 10 项全部 tier 2，已全部提交，无 tier 4 延后项、无「rejected 后仍真实存在」的问题。

## 未触及但有价值的真实项（留待后续 lane）

- **客户端命中停顿（hitstop / 顿帧）**：当前只有服务端 `MobState.hitstop`（击退硬直），
  客户端在重击命中时没有短暂的时间冻结或动作定格。要做成真正的顿帧需要改
  GameScene 的更新循环与 Phaser timescale，牵涉快照插值与输入预测，属于 tier 3/4，
  本轮未碰。建议后续 lane 单独评估，先做纯数据时长函数再决定是否接线。
- **技能指示圈的缓动曲线**：`client/render/cursor.ts` 的 dashSegments / markerProgress
  已是纯函数，但 Phaser tween 用的缓动字符串（Back/Sine/Cubic）仍写死在 Effects.ts，
  没有统一的纯数据缓动表。收益低于本批已做的震动/粒子分级，留待后续。
- **全量 `npm test` 的本机 flake**：56 个并行 vitest worker 时 10 分钟超时。
  这是环境问题，不是代码回归；按 CLAUDE.md 用静态计数 + 单文件复跑判定。
