import type { ProjectileState, ProjKind } from './types'

/** 锁定弹只能命中出膛时的目标；未锁定的弹丸沿用碰撞命中规则。 */
export function projectileCanHit(pr: Pick<ProjectileState, 'targetId'>, targetId: string): boolean {
  // 目标 id 的既有语义是字符串。未锁定弹靠碰撞命中，但坏值（数字/数组/对象）
  // 不该借 `targetId === null` 这条分支直接放行；守在最前面，锁定弹同样只认字符串 id。
  if (typeof targetId !== 'string') return false
  return pr.targetId === null || pr.targetId === targetId
}

/**
 * 弹丸的**分类信息**：配色与「是不是物理弹丸」。
 *
 * 为什么放在 shared/ 而不是留在 client/render/Effects.ts：这两样是**招式表的
 * 性质**，不是画法的性质 —— 物理弹丸不带辉光、不画出膛闪光（弓不会闪），
 * 而「这一发是不是物理的」由招式的 dmgType 决定。放在 shared/ 之后
 * tests/projKinds.test.ts 才能把两边钉在一起：
 * **projPhysicalOf(kind) 必须等于「用这个 kind 的招式 dmgType === 'phys'」**。
 *
 * 分错的后果实际发生过：白羽箭曾经套着比它本体还大的光晕，箭被自己的光吃掉，
 * 读起来只剩一条白线。那次是靠冻帧截图发现的，现在有断言守着。
 */

/** 全部弹丸种类。加成员时这里与 PROJ_COLOR 一起改，测试会盯着两边对齐 */
export const PROJ_KINDS: ProjKind[] = [
  'chiyanxi', 'lingming', 'baiyujian', 'shuipu', 'hanbing', 'jinshe', 'xuanfeng',
]

/**
 * 配色。**每一种一个色**，由测试断言不重复 —— 混战里「那一发是谁的」
 * 是要读出来的信息，两种弹丸同色就读不出来。
 */
export const PROJ_COLOR: Record<ProjKind, number> = {
  chiyanxi: 0xff8a3d,   // 炽炎袭 火
  lingming: 0xf5d874,   // 铃鸣 金（官方技能诗「流金四海焕辉光」）
  baiyujian: 0xf2f0e6,  // 白羽箭 素白
  shuipu: 0x5fb4e8,     // 水瀑 水蓝
  hanbing: 0xa8e6ff,    // 寒冰刺 冰。比水瀑更淡更冷 —— 水与冰要分得开
  jinshe: 0xffe14d,     // 金蛇狂舞 electric 金。比铃鸣的金更亮更黄
  xuanfeng: 0xcfe8d8,   // 旋风箭 带风的青白，和素白的白羽箭差半档
}

/**
 * 这一发是**物理**弹丸还是法术弹丸。
 *
 * 物理弹丸有两个不一样：不带辉光，也没有出膛闪光。
 * 与招式的 dmgType 必须一致，由 tests/projKinds.test.ts 钉住。
 */
export function projPhysicalOf(kind: ProjKind): boolean {
  return kind === 'baiyujian' || kind === 'xuanfeng'
}

export function projColorOf(kind: ProjKind): number {
  // kind 必须是字符串且是表里的自有键：PROJ_COLOR 继承了 Object.prototype，
  // 'toString' / '__proto__' 这类键取出来是函数或对象，`??` 拦不住，
  // 返回非 number 会把渲染的填充色毒成不可用值
  if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(PROJ_COLOR, kind)) {
    return 0xffffff
  }
  // 未知 kind（存档/协议脏数据）兜底白色：这里承诺 number，
  // 返回 undefined 会让渲染拿到不可用的填充色。
  // 原型链上的键不算一种 kind：PROJ_COLOR 是普通对象，
  // '__proto__' / 'toString' 读到的是原型链上的东西，不能当颜色。
  if (typeof kind !== 'string'
    || !Object.prototype.hasOwnProperty.call(PROJ_COLOR, kind)) return 0xffffff
  return PROJ_COLOR[kind as ProjKind] ?? 0xffffff
}
