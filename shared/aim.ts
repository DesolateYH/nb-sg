import type { MapDef } from './map'

/**
 * 「点地」类招式的落点规则。
 *
 * 点地圆（狂炎涌）、阵法（箭阵）、陷阱（旋箭阵）三个原型都要把玩家点的那个
 * 位置夹进射程里再钳进图内。**这条规则以前有两份实现**：
 * server/combatResolve.ts 的 clampToRange（判定用的那份，权威）与
 * client/render/Effects.ts 的 groundAoeLanding（画特效用的那份）。
 *
 * 两份的问题不是「重复」，是**它们必须逐字相同**：这套特效的验收方式就是
 * 「画出来的圈就是判定框本身」，差一点就是在骗玩家照着错的范围站位。
 * 靠注释互相提醒（原来两处各写了一句「与另一处逐字对应」）守不住这种约束。
 *
 * 所以提到 shared/。两端调同一个函数，差异从此不可能出现。
 *
 * 退化规则：**tx / ty 一起缺**才算没带落点，退化成「沿朝向的射程端点」。
 * 只给一半是非法输入（协议层已经把它当作不带落点），这里同样当没带。
 * 非有限坐标（NaN / Infinity）同样当没带：坏读数不该透传成 NaN 落点。
 * 远端玩家蓄气时客户端拿不到落点（那是私有字段），走的就是这条退化路径。
 */
export function clampToRange(
  map: Pick<MapDef, 'width' | 'height'>,
  px: number, py: number, facing: number, range: number,
  tx?: number, ty?: number,
): { x: number; y: number } {
  // 非有限或负射程按 0 处理：坏读数不该把落点抛到图外或 NaN
  if (!Number.isFinite(range) || range < 0) range = 0
  // 施法者坐标 / 朝向非有限时，下面沿朝向的退化落点会整条变成 NaN，
  // 一路毒到寻路与渲染。统一在算落点前夹回有限值。
  if (!Number.isFinite(px)) px = map.width / 2
  if (!Number.isFinite(py)) py = map.height / 2
  if (!Number.isFinite(facing)) facing = 0
  const has = tx !== undefined && ty !== undefined
    && Number.isFinite(tx) && Number.isFinite(ty)
  const wantX = has ? tx : px + Math.cos(facing) * range
  const wantY = has ? ty : py + Math.sin(facing) * range
  const dx = wantX - px
  const dy = wantY - py
  let x = wantX
  let y = wantY
  // 不能直接 Math.hypot(dx, dy)：dx / dy 接近 1e308 时平方和会溢出成 Infinity，
  // 归一化系数 dx/d 随之变成 0，落点就塌回施法者脚下。先按最大分量缩到 1 附近
  // 再求长度，任意有限坐标都不会溢出。
  const s = Math.max(Math.abs(dx), Math.abs(dy))
  if (s > 0) {
    const n = Math.hypot(dx / s, dy / s)
    // 真实距离 = s × n。它可能溢出成 Infinity，但「是否超出射程」的结论仍然正确。
    // 这里仍然用真实距离而不是 s 判定：斜向时 s 可能小于射程而 d 已经超了。
    const d = s * n
    // d 极小时归一化还是安全的：s>0 已保证 max(|dx/s|,|dy/s|)=1，
    // 于是 n>=1，不会除以零。原来额外要求 d>0.001 会让亚毫米级的极小射程
    // 漏夹 —— 落点留在射程外，「画出来的圈就是判定框」那条不变量就破了。
    if (d > range) {
      x = px + (dx / s / n) * range
      y = py + (dy / s / n) * range
    }
  }
  return {
    x: Math.max(0, Math.min(map.width, x)),
    y: Math.max(0, Math.min(map.height, y)),
  }
}
