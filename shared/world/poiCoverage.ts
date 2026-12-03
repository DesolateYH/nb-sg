/**
 * 驿站覆盖读数 —— 采集点与刷怪点里，有多少落在某座驿站的 POI_RADIUS 之内，列出落在外面的。
 *
 * 为什么要做：驿站周边构成（poiComposition）只看单座驿站；设计期还需要知道「哪些采集点
 * 与刷怪点离任何驿站都远」，那些地方玩家只能靠走路到达。这里按 WAYSTATIONS 与静态表
 * 现算，给出覆盖数与未覆盖清单，供设计期审计，不进协议、不进存档。
 *
 * ⚠ 覆盖口径（任一驿站半径内即覆盖）与措辞是 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'
import { MOB_SPAWNS } from '../mobs'
import { GATHER_NODES } from '../gather'
import { POI_RADIUS } from './poiComposition'

export interface PoiCoverage {
  gather: { covered: number; total: number; uncovered: string[] }
  spawns: { covered: number; total: number; uncovered: string[] }
  text: string
}

function nearAnyStation(x: number, y: number): boolean {
  return WAYSTATIONS.some((w) => Math.hypot(w.x - x, w.y - y) <= POI_RADIUS)
}

export function poiCoverage(): PoiCoverage {
  const gUn: string[] = []
  for (const n of GATHER_NODES) if (!nearAnyStation(n.x, n.y)) gUn.push(n.id)
  const sUn: string[] = []
  for (const s of MOB_SPAWNS) if (!nearAnyStation(s.x, s.y)) sUn.push(s.id)
  const gather = {
    covered: GATHER_NODES.length - gUn.length,
    total: GATHER_NODES.length,
    uncovered: gUn,
  }
  const spawns = {
    covered: MOB_SPAWNS.length - sUn.length,
    total: MOB_SPAWNS.length,
    uncovered: sUn,
  }
  return {
    gather,
    spawns,
    text: `驿站覆盖：采集点 ${gather.covered}/${gather.total}，刷怪点 ${spawns.covered}/${spawns.total}`,
  }
}
