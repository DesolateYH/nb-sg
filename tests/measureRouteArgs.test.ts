import { describe, it, expect } from 'vitest'
import { parseOnlySpec, argErrorText, planFromArgv } from '../shared/measureRouteArgs'

describe('measure-route --only 参数解析', () => {
  it('合法格式给出职业/等级/模式', () => {
    expect(parseOnlySpec('jianshi:12:solo')).toEqual({
      ok: true, spec: { cls: 'jianshi', level: 12, mode: 'solo' },
    })
    expect(parseOnlySpec('haojie:25:party')).toEqual({
      ok: true, spec: { cls: 'haojie', level: 25, mode: 'party' },
    })
  })

  it('缺 mode 给出专门的原因与文案', () => {
    const r = parseOnlySpec('jianshi:12')
    expect(r).toEqual({ ok: false, reason: 'missing-mode' })
    if (!r.ok) expect(argErrorText(r)).toMatch(/缺.*mode/)
  })

  it('缺整段值时也给出专门原因', () => {
    const r = parseOnlySpec(undefined)
    expect(r).toEqual({ ok: false, reason: 'missing-value' })
    if (!r.ok) expect(argErrorText(r)).toContain('--only')
  })
})

describe('measure-route --only 等级边界', () => {
  it.each([
    'jianshi:0x10:solo', 'jianshi:+12:solo', 'jianshi:12 :solo',
    'jianshi:1e2:solo', 'jianshi:012:solo',
  ])('--only=%s 非十进制正整数写法一律拒绝', (value) => {
    expect(parseOnlySpec(value)).toEqual({ ok: false, reason: 'bad-level' })
  })

  it('超出安全整数与非有限等级拒绝，合法十进制仍通过', () => {
    expect(parseOnlySpec('jianshi:9007199254740993:solo')).toEqual({
      ok: false, reason: 'bad-level',
    })
    expect(parseOnlySpec('jianshi:Infinity:solo')).toEqual({
      ok: false, reason: 'bad-level',
    })
    expect(parseOnlySpec('jianshi:25:solo')).toEqual({
      ok: true, spec: { cls: 'jianshi', level: 25, mode: 'solo' },
    })
  })
})

describe('planFromArgv 把 --only 校验结果接入整条运行计划', () => {
  it('--only 生成只跑配置，spec 来自校验结果且 level 是数字，其它旗标一并解析', () => {
    const r = planFromArgv(['--only', 'jianshi:12:solo', '--repeat', '3', '--gear', 'shop'])
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.plan.mode).toBe('only')
      expect(r.plan.spec).toEqual({ cls: 'jianshi', level: 12, mode: 'solo' })
      expect(r.plan.repeat).toBe(3)
      expect(r.plan.gears).toEqual(['shop'])
      expect(r.plan.checkpoints).toEqual([12, 15, 20, 25])
    }
  })

  it('--only 缺 mode 时整条 argv 直接给出人话错误，不再落到全矩阵', () => {
    const r = planFromArgv(['--only', 'jianshi:12'])
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.text).toMatch(/缺.*mode/)
  })

  it('--materials 优先于 --only，无旗标则跑全矩阵', () => {
    const m = planFromArgv(['--materials', '--only', 'jianshi:12:solo'])
    expect(m.ok && m.plan.mode).toBe('materials')
    const f = planFromArgv([])
    expect(f.ok && f.plan.mode).toBe('full')
    if (f.ok) expect(f.plan.gears).toEqual(['craft', 'shop'])
  })

  it('--repeat 非正整数让整条计划报错', () => {
    for (const v of ['0', '-2', 'abc', '1.5']) {
      expect(planFromArgv(['--repeat', v]).ok).toBe(false)
    }
  })

  it('--gear 拼错显式报错，不静默用错装备还报成功', () => {
    const r = planFromArgv(['--only', 'jianshi:12:solo', '--gear', 'shpo'])
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.text).toMatch(/--gear/)
  })

  it('--repeat / --gear 缺值也报错，不静默套默认值', () => {
    for (const argv of [['--repeat'], ['--gear'], ['--only', 'jianshi:12:solo', '--repeat']]) {
      expect(planFromArgv(argv).ok).toBe(false)
    }
  })

  it('未知旗标名与 --key=value 写法显式报错，不静默落到全矩阵', () => {
    for (const argv of [
      ['--only=jianshi:12:solo'], ['--gears', 'shpo'], ['--onlly', 'jianshi:12:solo'],
    ]) {
      const r = planFromArgv(argv)
      expect(r.ok).toBe(false)
      if (!r.ok) expect(r.text).toMatch(/旗标/)
    }
  })
})
