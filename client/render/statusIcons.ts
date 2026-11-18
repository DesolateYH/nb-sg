import type Phaser from 'phaser'
import { STATUSES } from '../../shared/status'
import type { StatusNet } from '../../shared/protocol'

/** 同时最多显示几个。头顶挤满反而什么都看不出来 */
export const ICON_MAX = 4

/**
 * 收缩条的参考时长。协议里没有「初始时长」这个字段，为了画一根条去加它
 * 不值得——这根条要表达的是「快结束了」，不是精确百分比。
 */
export const ICON_FULL_S = 2

/** 一个图标占的横向像素 */
export const ICON_W = 12

export interface StatusIcon {
  glyph: string
  color: number
  /** 收缩条的比例，0~1 */
  ratio: number
}

/**
 * 把一串状态整理成要画的图标。**纯函数**，所以能在 node 环境单测
 * ——和 client/render/labels.ts 的 stackLabels 同一个套路：
 * 「画什么」可测，「怎么画」交给 Phaser。
 *
 * 有害的排前面：被 ICON_MAX 挤掉时先保留威胁信息。
 * 同类按 id 定序，所以顺序与入参顺序无关——否则快照顺序一变图标就跳。
 */
export function iconRow(list: StatusNet[], max = ICON_MAX): StatusIcon[] {
  // slice 的第二个参数为负时是「从尾部数」，会把「一个都不显示」变成
  // 「少显示最后一个」；NaN / Infinity 也不是能直接交给 slice 的上限。
  // 统一收成 [0, ...] 的整数，非有限数按 0 处理。
  const limit = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 0
  // 滚动发布时客户端可能比服务端旧，快照里会出现本地状态表没有的 id。
  // 先过滤掉未知 id：否则读 STATUSES[id].harmful 会让整帧渲染直接抛错。
  const known = list.filter((s) => Object.prototype.hasOwnProperty.call(STATUSES, s.id))
  const sorted = [...known].sort((a, b) => {
    const ha = STATUSES[a.id].harmful ? 0 : 1
    const hb = STATUSES[b.id].harmful ? 0 : 1
    if (ha !== hb) return ha - hb
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  })
  return sorted.slice(0, limit).map((s) => {
    const def = STATUSES[s.id]
    // 快照里 remain 可能是 NaN / Infinity（旧服务端、坏读数）。直接相除会得
    // NaN ratio，喂给 fillRect 就是一条 NaN 宽的条 —— 静默画坏，先夹回有限。
    const remain = Number.isFinite(s.remain) ? s.remain : 0
    return {
      glyph: def.glyph,
      color: def.color,
      ratio: Math.max(0, Math.min(1, remain / ICON_FULL_S)),
    }
  })
}

/** 建 ICON_MAX 个复用的 Text。每帧新建 Text 会把 GC 打爆 */
export function makeStatusTexts(scene: Phaser.Scene): Phaser.GameObjects.Text[] {
  return Array.from({ length: ICON_MAX }, () => scene.add.text(0, 0, '', {
    fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
    fontSize: '11px',
  }).setOrigin(0.5, 0).setVisible(false))
}

/**
 * 把图标画在血条上方。x 是**中心**（和 drawHpBar 一致），y 是血条的顶边。
 * 一块常驻 Graphics 画底衬与收缩条，一组复用的 Text 画那个字。
 */
export function drawStatusIcons(
  g: Phaser.GameObjects.Graphics,
  texts: Phaser.GameObjects.Text[],
  x: number, y: number, icons: StatusIcon[],
): void {
  g.clear()
  const left = x - (icons.length * ICON_W) / 2
  for (let i = 0; i < texts.length; i++) {
    const ic = icons[i]
    if (!ic) {
      texts[i].setVisible(false)
      continue
    }
    const cx = left + i * ICON_W + ICON_W / 2
    // 底衬压暗，让字在任何地面色上都读得出来
    g.fillStyle(0x000000, 0.5)
    g.fillRect(cx - ICON_W / 2 + 1, y - 16, ICON_W - 2, 14)
    // 收缩条贴在底衬下沿
    g.fillStyle(ic.color, 1)
    g.fillRect(cx - ICON_W / 2 + 1, y - 4, (ICON_W - 2) * ic.ratio, 2)
    texts[i].setVisible(true)
    texts[i].setColor(`#${ic.color.toString(16).padStart(6, '0')}`)
    texts[i].setText(ic.glyph)
    texts[i].setPosition(cx, y - 16)
  }
}

/** 一起销毁，别漏 Text —— 它们不是 Graphics 的子对象 */
export function destroyStatusIcons(
  g: Phaser.GameObjects.Graphics, texts: Phaser.GameObjects.Text[],
): void {
  g.destroy()
  for (const t of texts) t.destroy()
}
