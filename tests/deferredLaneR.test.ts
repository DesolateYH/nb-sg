import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const deferred = readFileSync(resolve(process.cwd(), 'DEFERRED.md'), 'utf8')

describe('DEFERRED.md 记录 LANE R/5 延后项', () => {
  it('标注了 lane 与 30 轮', () => {
    expect(deferred).toContain('LANE R/5')
    expect(deferred).toContain('30 轮')
  })

  it('列出本轮明确没做的 tier 4 世界内容项', () => {
    const section = deferred.slice(deferred.indexOf('## LANE R/5'))
    for (const kw of ['秘境', '协议字段', '世界状态', '新实体', '服务端刷怪']) {
      expect(section, kw).toContain(kw)
    }
  })

  it('每项说明为什么不做与有权限后怎么做', () => {
    const section = deferred.slice(deferred.indexOf('## LANE R/5'))
    expect(section).toContain('原因')
    expect(section).toContain('后续')
  })
})
