/**
 * 地面标签的避让排版。纯函数、不碰 Phaser，所以能直接单测。
 *
 * 为什么需要：一只怪死了会把整张掉落表**掉在同一个坐标上**
 * （见 server/combatResolve.ts 的 killMob——每件东西都取 m.x / m.y），
 * 客户端照着世界坐标摆名字，6 行字就全落在同一个像素上糊成一条白杠。
 * 这里按「已经占住的行」把后来的往上顶一行，直到不咬字。
 */

export interface LabelBox {
  /** 稳定标识。排版顺序只看它和坐标，保证同一帧输入给出同一结果 */
  key: string
  /** 屏幕坐标下的文字中心 x */
  x: number
  /** 屏幕坐标下的文字基线 y（原点 0.5, 1，所以是底边） */
  y: number
  /** 文字宽度，判横向是否咬字用 */
  w: number
}

/** 行高。11px 字号加上底板的 padding 实际占 15px 高，留 16 刚好不叠板 */
export const LABEL_LINE_H = 16

/** 两块文字之间至少留这么宽的空隙才算不咬字 */
const LABEL_GAP = 4

/**
 * 返回每个 key 应该用的 y。x 不动——横向挪动会让名字对不上下面的东西。
 */
export function stackLabels(boxes: LabelBox[], lineH = LABEL_LINE_H): Map<string, number> {
  const out = new Map<string, number>()
  // 先按 y 再按 key 排：靠前（y 大）的先占底行，与遮挡顺序一致；
  // key 是第二关键字，才不会因为入参顺序变化而每帧重排
  const order = [...boxes].sort((a, b) => (b.y - a.y) || (a.key < b.key ? -1 : 1))
  const placed: { x: number; y: number; w: number }[] = []

  for (const b of order) {
    let y = b.y
    // 每次撞到都跳到那一行的上一行，y 严格变小，所以必然收敛；
    // guard 只是防御，正常最多迭代 placed.length 次
    for (let guard = 0; guard <= boxes.length; guard++) {
      const hit = placed.find(
        (q) => Math.abs(q.y - y) < lineH && Math.abs(q.x - b.x) < (q.w + b.w) / 2 + LABEL_GAP,
      )
      if (!hit) break
      y = hit.y - lineH
    }
    placed.push({ x: b.x, y, w: b.w })
    out.set(b.key, y)
  }
  return out
}
