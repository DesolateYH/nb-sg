# 跨任务线索与范围外发现

协调会话记录。这些发现来自各 worker 的回报，供后续任务或集中整合时处理。

## 待处理（真实缺陷，文件暂无归属）

### Actors.ts：blinkOpen / breathe 每帧换 seed，怪物从不真正眨眼

- 来源：W3-T2 回报（`docs/iterations/2026-11-10/subtask-w3-t2.md` 遗留风险）。
- 现象：`client/render/Actors.ts` 的 `blinkOpen` / `breathe` 调用点每帧更换 seed。
  实测 10 秒内出现 22 次单帧闭合、最大闭眼幅度仅 8%——怪从不真正眨眼，并伴随
  呼吸抖动。
- 所有权：`client/render/Actors.ts` 原属 W3-T1（已完成），当前无后续任务覆盖。
- 建议：集中整合阶段单独处理（补一个稳定 seed/相位的回归测试再最小修复）。

## 已转交并修复

- `shared/sim.ts` 锁定型技能弹丸 `facing` 不更新（出膛闪光画在背后）：
  W3-T1 发现 → 已由 W1-T3 修复（`9497b8a`）。
