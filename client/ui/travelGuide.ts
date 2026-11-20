/**
 * 交通层在全屏世界地图上的**纯数据图元**。和 worldMap.ts / hudLayout.ts
 * 同一条规矩：只算「画什么、画在哪」，不碰 Phaser，所以坐标能直接单测。
 * 实际画法在 client/render/worldMapView.ts。
 *
 * 数据全部从 shared/travel.ts 与 shared/waystation.ts 现算，不另存状态、不进
 * 协议 —— 两端从同一份驿站表和 visited 各算各的，必然同值。
 */

import { travelEdges, caravanFleet } from '../../shared/travel'
import { waystationOf } from '../../shared/waystation'
import { toMap, type MapLayout } from './worldMap'

/** 地图上的一条传送网络连线（世界坐标，渲染层再投影到屏幕） */
export interface RouteLine {
  x1: number
  y1: number
  x2: number
  y2: number
}

/**
 * 踏勘网络：只画**两端都踏勘过**的路网边。
 *
 * 全画的话开局就是一张满屏的线网，探索和「走遍巴郡」那件事没了；只画亮起的
 * 两端之间那段，玩家每踏勘一座就多看见一条连线，网络随探索长出来。坐标直接
 * 取 waystationOf（驿站表里就有），不另抄一份。
 * visited 来自存档，坏数据可能是 null 或原型链键，先收窄成字符串集合。
 */
export function routeLines(visited: readonly string[]): RouteLine[] {
  const seen = new Set(
    Array.isArray(visited) ? visited.filter((v): v is string => typeof v === 'string') : [],
  )
  const out: RouteLine[] = []
  for (const e of travelEdges()) {
    if (!seen.has(e.a) || !seen.has(e.b)) continue
    const a = waystationOf(e.a)
    const b = waystationOf(e.b)
    if (!a || !b) continue
    out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y })
  }
  return out
}
/** 地图上一个商队标记。坐标已投影到地图像素，dir 是行进朝向 */
export interface CaravanMark {
  id: string
  x: number
  y: number
  dir: number
}

/**
 * 商队在世界地图上的标记：把 caravanFleet(tick) 的世界坐标经 toMap 投影到
 * 地图像素。和 worldMapView 画其它标记走同一个 toMap，坐标口径才一致。
 * 纯数据，不碰 Phaser；tick 非有限时 caravanFleet 已按 0 处理。
 */
export function caravanMarks(tick: number, layout: MapLayout): CaravanMark[] {
  return caravanFleet(tick).map((c) => {
    const p = toMap(c.x, c.y, layout)
    return { id: c.id, x: p.x, y: p.y, dir: c.dir }
  })
}

/** 交通层图例项：颜色 + 文字，和 worldMap 的 LegendItem 同形 */
export interface TravelLegendItem { color: number; text: string }

/**
 * 全屏地图上交通层那几个新标记的图例：踏勘过的驿站、未踏勘的、商队、传送
 * 网络连线。颜色与 render 层画标记用的同一批（金菱形 / 压暗 / 商队色 / 连线色），
 * 不另起一套。纯数据，不碰 Phaser，两端同值。
 */
export function travelLegend(): TravelLegendItem[] {
  return [
    { color: 0xe0a53c, text: '驿站（已踏勘）' },
    { color: 0x7b8090, text: '驿站（未踏勘）' },
    { color: 0x8fd0d8, text: '商队' },
    { color: 0xffd479, text: '传送网络' },
  ]
}

/**
 * 交通网综合图元：把「踏勘网络连线」与「商队标记」合到一处，给渲染层一次取齐
 * （世界地图开着时两个都要画）。每个图元带 kind 区分画法、以及投影后的 x/y。
 * 连线取线段中点作代表点，商队取车头位置。纯数据、确定性、不碰 Phaser。
 */
export interface TravelNetMark {
  kind: 'line' | 'caravan'
  x: number
  y: number
}

export function travelNetworkMarks(
  visited: readonly string[], tick: number, layout: MapLayout,
): TravelNetMark[] {
  const lines: TravelNetMark[] = routeLines(visited).map((l) => ({
    kind: 'line' as const,
    x: (l.x1 + l.x2) / 2,
    y: (l.y1 + l.y2) / 2,
  }))
  const caravans: TravelNetMark[] = caravanMarks(tick, layout).map((c) => ({
    kind: 'caravan' as const,
    x: c.x,
    y: c.y,
  }))
  return [...lines, ...caravans]
}
