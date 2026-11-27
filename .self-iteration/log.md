# run7 lane B — NPC / 对话 / 江湖生态 500 轮

## round 1 RED
tests/npcIdentity.test.ts（stub `export {}`）：8 failed。
逐字原文：
- `TypeError: Cannot read properties of undefined (reading 'length')`（NPC_PROFILES.length）
- `TypeError: NPC_PROFILES is not iterable`
- `TypeError: profileOf is not a function`
- `TypeError: profileSummary is not a function`

## round 1-10 done
- 10 个纯数据模块（身份/势力/籍贯/年龄/特质/称号/外貌/声线/方言/口头禅）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 1-10：PASS，issues=[]。
