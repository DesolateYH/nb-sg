/**
 * 新手引导的**步骤规则**。
 *
 * 入场页已经列了一整屏操作说明，但它只出现一次：点「进入游戏」之后那一屏就
 * 没了，而玩家此刻要做的第一件事是什么，游戏里一个字都没说。引导补的是这一段
 * ——五条，每条对应一个**真的做得出来的动作**：走一步、打一下、开背包、
 * 接一张悬赏、交一次差。走完正好是这个 demo 的一整圈。
 *
 * **只管顺序，不管文案，也不管存哪儿。**
 *   - 文案在 client/ui/guide.ts：键位写在 client/input/Keys.ts 里，而 shared
 *     不该 import client（手机上更是另一套说法，没有右键也没有 F2）
 *   - 记录在 localStorage，按角色分（见 client/ui/guide.ts）——引导记录是
 *     客户端偏好，不占服务器存档、不进协议
 *
 * 所以这里是纯函数：喂「已经做过哪几件」，答「下一条是什么」。
 */

export type GuideStepId = 'move' | 'attack' | 'bag' | 'bounty' | 'claim' | 'map'

/**
 * 六条的顺序。**先动起来，再打，再看背包，接着是悬赏那一整圈，最后教探索**：
 * 反过来把「接悬赏」放最前面的话，新玩家得先走到木牌前 —— 而他还不会走。
 * 全屏地图放在最后：走完一整圈之后才需要回答「接下来往哪走」，那时候它才
 * 是个真问题。
 */
export const GUIDE_ORDER: readonly GuideStepId[] = [
  'move', 'attack', 'bag', 'bounty', 'claim', 'map',
]

export function isGuideStepId(v: unknown): v is GuideStepId {
  return typeof v === 'string' && (GUIDE_ORDER as readonly string[]).includes(v)
}

/** 第几条（1 起）。追踪条上要报「引导 2/5」，玩家才知道这事有个头 */
export function guideStepNo(id: GuideStepId): number {
  return GUIDE_ORDER.indexOf(id) + 1
}

export const GUIDE_TOTAL = GUIDE_ORDER.length

/**
 * 下一条提示是什么。跳过了、或者五条都做过了，返回 null（不显示引导）。
 *
 * **按 GUIDE_ORDER 取第一条没做过的，而不是按 done 的最后一项往后数。**
 * 玩家完全可能先打怪再走路（右键点怪会自己走过去），那时 done 里已经有
 * 'attack' 了；按顺序取的话这一条会自动跳过去，不会出现「教他做一件
 * 他刚做完的事」。done 允许含表外的字符串 —— 它来自 localStorage，
 * 是用户能直接改的。
 */
export function nextGuideStep(a: { done: readonly string[]; skipped: boolean }): GuideStepId | null {
  if (a.skipped) return null
  // done 来自用户能直接改的 localStorage，parseGuidePrefs 会挡住非数组，
  // 但纯函数被直接调用时也该退化为「一条都没做过」，而不是把字符串当数组
  const done = Array.isArray(a.done) ? a.done : []
  return GUIDE_ORDER.find((id) => !done.includes(id)) ?? null
}

/** 记一条做过了。已经有就原样返回，省掉一次无谓的落盘 */
export function withGuideDone(
  done: readonly GuideStepId[], id: GuideStepId,
): GuideStepId[] {
  const safe = Array.isArray(done) ? done : []
  return safe.includes(id) ? [...safe] : [...safe, id]
}

/**
 * 这个角色已经在玩了吗。
 *
 * 用途只有一个：**老角色第一次在这台机器上进场时不该被拉回第一条提示。**
 * 引导记录存在 localStorage 里，换浏览器、清过缓存、或者在第二台设备上登录
 * 都会读成「一条都没做过」——而一个 8 级、交过三张悬赏的角色被教「右键点地
 * 走两步」是明显不对的。判据取三个只增不减的量：等级、击杀、交差数。
 * 三者全是初值才当新角色。
 */
export function veteranCharacter(
  a: { level: number; kills: number; bounties: number },
): boolean {
  return a.level > 1 || a.kills > 0 || a.bounties > 0
}
