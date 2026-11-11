import { describe, it, expect } from 'vitest'
import {
  TICK_RATE, TICK_DT, SIM_DT, PLAYER_W, PLAYER_H,
  CELL, MAP_W, MAP_H, GRID_W, GRID_H, CENTER_X, CENTER_Y,
  RING_INNER, RING_MID, RING_OUTER, PLAYER_R, MOB_R,
  PATROL_RADIUS, PATROL_OMEGA, MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC,
  expToNext,
} from '../shared/constants'

describe('constants', () => {
  it('tick 率与 tick 间隔互为倒数', () => {
    expect(TICK_RATE).toBe(20)
    expect(TICK_DT).toBeCloseTo(1 / TICK_RATE, 10)
  })

  it('一个 server tick 正好等于 3 个 sim 子步', () => {
    expect(SIM_DT * 3).toBeCloseTo(TICK_DT, 10)
  })

  it('玩家渲染尺寸是 32x48', () => {
    expect(PLAYER_W).toBe(32)
    expect(PLAYER_H).toBe(48)
  })
})

describe('俯视角网格常量', () => {
  it('地图整除格子，格数与网格宽高一致', () => {
    expect(MAP_W).toBe(9600)
    expect(MAP_H).toBe(9600)
    expect(CELL).toBe(32)
    expect(MAP_W % CELL).toBe(0)
    expect(GRID_W).toBe(MAP_W / CELL)
    expect(GRID_H).toBe(MAP_H / CELL)
    expect(GRID_W * GRID_H).toBe(90000)
  })

  it('中心村在地图正中', () => {
    expect(CENTER_X).toBe(MAP_W / 2)
    expect(CENTER_Y).toBe(MAP_H / 2)
  })

  it('三环半径递增，且外环覆盖到地图角落', () => {
    expect(RING_INNER).toBeLessThan(RING_MID)
    expect(Math.hypot(MAP_W / 2, MAP_H / 2)).toBeGreaterThan(RING_MID)
    // 外环振幅上限 16% 仍须压在半图宽之内，否则最外一带会被图边挤没
    expect(RING_OUTER * 1.16).toBeLessThan(MAP_W / 2)
  })

  it('碰撞半径是原包围盒的一半，膨胀量正好半格', () => {
    expect(PLAYER_R).toBe(PLAYER_W / 2)
    expect(PLAYER_R).toBe(CELL / 2)
    expect(MOB_R).toBeGreaterThan(PLAYER_R)
  })

  it('巡逻切向速度低于最慢的怪，否则怪永远追不上自己的巡逻点', () => {
    // 竹叶青 speed 60 是最慢的；切向速度 = ω × r
    expect(PATROL_OMEGA * PATROL_RADIUS).toBeLessThan(60)
  })

  it('命令闸比输入流闸严得多：输入每子步一条，命令是稀疏的', () => {
    expect(MAX_CMDS_PER_SEC).toBe(20)
    expect(MAX_INPUTS_PER_SEC).toBeGreaterThan(MAX_CMDS_PER_SEC)
  })

  it('非正、非有限与小数等级按 1 级算阈值 —— 否则 0 级送免费升级，负数送好几级', () => {
    expect(expToNext(1)).toBe(100)
    expect(expToNext(2)).toBe(200)
    expect(expToNext(0)).toBe(100)
    expect(expToNext(-5)).toBe(100)
    expect(expToNext(NaN)).toBe(100)
    expect(expToNext(Infinity)).toBe(100)
    expect(expToNext(-Infinity)).toBe(100)
    expect(expToNext(1.9)).toBe(100)
    expect(expToNext(2.9)).toBe(200)
  })
})
