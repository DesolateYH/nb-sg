import { MAP_H, MAP_W } from '../../shared/constants'
import { GATHER_NODES } from '../../shared/gather'
import { WAYSTATIONS, type WaystationId } from '../../shared/waystation'
import { ITEMS } from '../../shared/items'
import type { ItemId } from '../../shared/types'

/**
 * 全屏世界地图的**排版**。和 hudLayout.ts 同一条规矩：纯数据，不碰 Phaser，
 * 所以「有没有跑出屏幕」「标签有没有压在一起」能直接单测。
 *
 * 为什么要有这块 UI：右上角那张小地图只有 168 px，而世界已经是 4800×4800、
 * 四带、九座驿站、四十四处采集点。168 px 上一座驿站是两个像素的菱形，
 * 名字一个都放不下 —— 「哪座驿站在哪」这件事读不出来，而那正是玩家最需要
 * 从地图上读到的东西。
 *
 * 小地图不动：它答的是「我现在在哪一带、附近有没有怪」，是**战斗中**的信息。
 * 全屏地图答的是「我要去哪、还有哪没去过」，是**决定下一步**的信息。
 * 两者是两个问题，合成一个会让常驻那张变得又大又吵。
 */

/** 地图四边留白。**给得比 HUD 多**：这块 UI 是全屏覆盖，四周要留出「盖住了」的感觉 */
const MARGIN = 56
/** 地图上方给标题与图例留的高度 */
const HEAD_H = 46

export interface MapLayout {
  /** 地图正方形的边长（像素）。世界是正方形的，所以这一个数就够 */
  size: number
  /** 左上角 */
  x: number
  y: number
  /** 标题那一行的基线 */
  titleY: number
  /**
   * 图例那一行的基线。**在地图上方**（标题之下）。
   *
   * 第一版放在地图下方，结果和屏幕底部的技能栏叠在一起 —— 技能栏离底边
   * 64 px，而地图块垂直居中之后底边正好落在那一带。挪到上方之后
   * 那一整条是空的（HUD 的面板在左上，标题居中，两者不冲突）。
   */
  legendY: number
}

/**
 * 按屏幕尺寸算这块 UI 的位置。
 *
 * 地图**必须是正方形**：巴郡东郊是 4800×4800，拉成长方形之后玩家读出来的
 * 「离哪条边近」就是错的（这和小地图不压 Y_SCALE 是同一条理由）。
 * 所以边长取「短边减去留白」，再在长边方向上居中。
 */
export function worldMapLayout(vw: number, vh: number): MapLayout {
  const size = Math.max(120, Math.min(vw, vh) - MARGIN * 2 - HEAD_H)
  // 整块（标题 + 图例 + 地图）垂直居中，地图本体在下面
  const top = Math.round((vh - size - HEAD_H) / 2)
  return {
    size,
    x: Math.round((vw - size) / 2),
    y: top + HEAD_H,
    titleY: top + 12,
    legendY: top + HEAD_H - 10,
  }
}

/** 世界坐标 → 全屏地图上的像素。正投影，两轴同一个比例 */
export function toMap(wx: number, wy: number, l: MapLayout): { x: number; y: number } {
  return { x: l.x + (wx / MAP_W) * l.size, y: l.y + (wy / MAP_H) * l.size }
}

export interface MapMark {
  x: number
  y: number
  /** 显示的文字。空串 = 只画点不写字 */
  label: string
  kind: 'station' | 'station-unknown' | 'node' | 'self'
}

/**
 * 图上要标的东西。
 *
 * **驿站一律列出，没踏勘过的画灰的**：藏起来的话玩家不知道世界上还有那几座，
 * 而列出来它同时是一张待办清单（这和驿站页的取舍一致）。
 *
 * 采集点**只画点、不写字**：四十四处，全写上名字整张图会糊成一片。
 * 点的颜色按产什么分，图例里说清哪个色是什么。
 */
export function mapMarks(visited: readonly string[], selfX: number, selfY: number): MapMark[] {
  const out: MapMark[] = []
  for (const n of GATHER_NODES) {
    out.push({ x: n.x, y: n.y, label: '', kind: 'node' })
  }
  for (const w of WAYSTATIONS) {
    out.push({
      x: w.x,
      y: w.y,
      label: w.name,
      kind: visited.includes(w.id as WaystationId) ? 'station' : 'station-unknown',
    })
  }
  // 自己画在**最后**：地图上点会挤在一起，被一座驿站盖住自己的位置
  // 是这块 UI 唯一不能出的错（和小地图同一条规矩）
  out.push({ x: selfX, y: selfY, label: '', kind: 'self' })
  return out
}

/** 采集点按产什么上色。与掉落图标那边的色号保持一致 */
export const NODE_COLOR: Partial<Record<ItemId, number>> = {
  zhusun: 0xc8d47a,
  lugen: 0xd9e0c8,
  canyu: 0x8fa89a,
  chitiekuang: 0xa55b40,
}

/** 图例。一行四项，与 NODE_COLOR 一一对应 —— 只画点不写字的那些靠它认 */
export function legendItems(): { color: number; text: string }[] {
  return (Object.keys(NODE_COLOR) as ItemId[])
    .map((id) => ({ color: NODE_COLOR[id]!, text: ITEMS[id].name }))
}

/** 已踏勘 / 未踏勘的驿站各几座。标题那一行要报「9 座里去过几座」 */
export function visitedCount(visited: readonly string[]): { got: number; all: number } {
  return {
    got: WAYSTATIONS.filter((w) => visited.includes(w.id)).length,
    all: WAYSTATIONS.length,
  }
}
