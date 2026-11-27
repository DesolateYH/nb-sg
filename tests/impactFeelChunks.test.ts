import { describe, it, expect } from 'vitest'
import { slamChunks, SLAM_CHUNKS, SLAM_CHUNK_ANGLE_JITTER } from '../client/render/impactFeel'
import { Y_SCALE } from '../client/render/project'

/**
 * 重击掀起的土块。旧实现 14 块角度写死 (2πi)/14+0.2：每次砸地都是同一张图，
 * 连着几记重击会看出是复制粘贴。这里把散射做成纯数据：基础均分角与落地半径
 * 沿用旧值，加一点按种子的确定式抖动，让每一下的土块朝向略有不同。
 */
describe('slamChunks', () => {
  it('块数沿用旧值，结果确定', () => {
    expect(SLAM_CHUNKS).toBe(14)
    const pts = slamChunks(SLAM_CHUNKS, 130, 7)
    expect(pts).toHaveLength(14)
    expect(pts).toEqual(slamChunks(SLAM_CHUNKS, 130, 7))
  })

  it('落点仍在判定边缘（radius*0.95），纵向压 Y_SCALE', () => {
    for (const p of slamChunks(14, 130, 3)) {
      const worldR = Math.hypot(p.dx, p.dy / Y_SCALE)
      expect(worldR).toBeCloseTo(130 * 0.95, 6)
    }
  })

  it('抖动落在旧基准角附近的给定区间内', () => {
    expect(SLAM_CHUNK_ANGLE_JITTER).toBe(0.18)
    // 基准角 (2πi)/14 + 0.2；抖动后相对基准的夹角不超过上限
    for (let i = 0; i < 14; i++) {
      const p = slamChunks(14, 100, 3)[i]
      const base = (Math.PI * 2 * i) / 14 + 0.2
      const actual = Math.atan2(p.dy / Y_SCALE, p.dx)
      let delta = actual - base
      while (delta > Math.PI) delta -= Math.PI * 2
      while (delta < -Math.PI) delta += Math.PI * 2
      expect(Math.abs(delta)).toBeLessThanOrEqual(SLAM_CHUNK_ANGLE_JITTER + 1e-9)
    }
  })

  it('不同种子抖动不同；非有限参数返回空数组', () => {
    expect(slamChunks(14, 130, 1)).not.toEqual(slamChunks(14, 130, 2))
    expect(slamChunks(0, 130, 1)).toEqual([])
    expect(slamChunks(Number.NaN, 130, 1)).toEqual([])
    expect(slamChunks(14, Number.NaN, 1)).toEqual([])
    expect(slamChunks(14, 130, Number.NaN)).toEqual([])
  })

  it('极大有限种子下土块坐标仍是有限数，落点仍在同一圈上', () => {
    for (const seed of [1e308, -1e308, Number.MAX_VALUE]) {
      const pts = slamChunks(14, 130, seed)
      expect(pts).toHaveLength(14)
      for (const p of pts) {
        expect(Number.isFinite(p.dx)).toBe(true)
        expect(Number.isFinite(p.dy)).toBe(true)
        expect(Math.hypot(p.dx, p.dy / Y_SCALE)).toBeCloseTo(130 * 0.95, 6)
      }
    }
  })
})
