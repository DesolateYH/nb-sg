import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * GameScene 的伤害飘字门控。Phaser 场景在 node 里不能实例化，所以和
 * miscOrphanConsumer 一样读源码断言接线形状：popDamage 只能出现在
 * showDamage 开关的 if 里，且全文只有这一处绘制入口。
 */
const src = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')

describe('GameScene — 伤害飘字受 showDamage 开关控制', () => {
  it('popDamage 只在 hudPrefVisible(..., showDamage) 为真时调用', () => {
    expect(src).toMatch(
      /if \(hudPrefVisible\(this\.hudPrefs, 'showDamage'\)\) \{\s*popDamage\(this, ev\.x, ev\.y, ev\.amount/,
    )
  })

  it('全文只有一处 popDamage 绘制入口，没有旁路', () => {
    expect(src.match(/popDamage\(this,/g)).toHaveLength(1)
  })

  it('设置页回调把当前偏好交给 hudPrefs 字段', () => {
    expect(src).toContain('this.menu.onHudPrefsChange((p) => {')
  })
})
