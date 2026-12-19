<script setup lang="ts">
import type { Life, Snapshot } from '../core/model'
import type { FamilyOperation, familyView } from '../core/household'
import { yuan } from './money'
const props = defineProps<{
  g: Snapshot<Life>
  family: NonNullable<ReturnType<typeof familyView>>
}>()
type FamilyAction =
  | Exclude<FamilyOperation, { type: 'inherit' }>
  | { type: 'retire' }
  | { type: 'relationship'; id: number; action: 'support' }
defineEmits<{
  action: [op: FamilyAction, title?: string, description?: string]
  inherit: [id: number]
}>()
const { g, family } = props
const first = family.children[0]
const methods = { 出生: '共同抚育', 收养: '申请收养', 重组家庭: '接来继子女' }
const offers = family.offers.filter(
  ({ kind }) => kind === '收养' || (g.spouse >= 0 && (kind === '出生' || g.flags.remarried)),
)
</script>
<template>
  <div class="fundhead">
    <section>
      <small>第 {{ g.generation }} 代 · {{ g.born }} 年出生</small><b>{{ g.name }}　{{ g.a }} 岁</b>
    </section>
    <section>
      <small>家庭净资产</small><b>{{ yuan(family.total) }}</b>
    </section>
  </div>
  <h3 v-if="g.ancestors.length">家族放映册</h3>
  <div v-for="(a, i) in g.ancestors" :key="i" class="item">
    <div class="fill">
      <b>{{ a.name }}　{{ a.born }} — {{ a.when }}</b
      ><small>{{ a.cause }} · 留下 {{ yuan(a.part) }}</small>
    </div>
  </div>
  <template v-if="!g.done && g.a >= 22 && family.children.length < 3">
    <div class="wrap">
      <button
        v-for="{ kind, reason } in offers"
        :key="kind"
        class="soft"
        :disabled="!!reason"
        :title="reason || ''"
        @click="
          $emit(
            'action',
            { type: 'welcome', kind },
            methods[kind] + '？',
            '需要 20 精力，抚育费用按月支付，孩子会做自己的决定。',
          )
        "
      >
        {{ methods[kind] }}
      </button>
    </div>
    <small
      >共同抚育需伴侣亲近度达到 68，双方满 22 岁，最小的孩子满 2 岁。家庭可照料三位子女。</small
    >
    <small v-for="x in offers.filter((x) => x.reason)" :key="x.kind"
      >{{ methods[x.kind] }} · {{ x.reason }}</small
    >
  </template>
  <div v-if="!g.done && g.a >= 45 && !g.retired && family.total >= 1500000" class="item">
    <div class="fill"><b>提前退休</b><small>保留现有资产，退休后可提前交棒。</small></div>
    <button
      class="soft"
      @click="$emit('action', { type: 'retire' }, '提前退休？', '工资结算将改为退休金。')"
    >
      退休
    </button>
  </div>
  <h3>子女与传承</h3>
  <p>
    退休后交棒可安排净资产的四分之一。离世后先扣负债，保留伴侣应得份额，再分配公益款与遗产。指定接班人优先以企业权益抵扣份额。采用简化游戏规则。
  </p>
  <div v-if="!g.done" class="wrap">
    <button
      v-for="split in ['equal', 'prefer'] as const"
      :key="split"
      :class="g.willPlan.split === split ? 'primary' : 'soft'"
      @click="$emit('action', { type: 'will', split })"
    >
      {{ split === 'equal' ? '平均分配' : '接班人优先' }}
    </button>
    <button
      v-for="charity in [0, 10, 50]"
      :key="charity"
      :class="g.willPlan.charity === charity ? 'primary' : 'soft'"
      @click="$emit('action', { type: 'will', charity })"
    >
      公益 {{ charity }}%
    </button>
  </div>
  <div v-else-if="first" class="note">
    伴侣共同财产保留 {{ yuan(first.common) }} · 公益款 {{ yuan(first.charity) }}
  </div>
  <div v-for="{ id, age, part, eligible } in family.children" :key="id" class="item">
    <div class="fill">
      <b
        >{{ g.people[id].name }} · {{ age }} 岁{{
          g.willPlan.heir === id ? ' · 指定接班人' : ''
        }}</b
      >
      <small
        >{{ g.people[id].career }}　可分配 {{ yuan(part) }} · 个人积蓄
        {{ yuan(g.people[id].savings) }}</small
      >
    </div>
    <template v-if="!g.done">
      <button
        v-if="age >= 6 && age < 18"
        class="soft"
        :disabled="g.energy < 20"
        @click="$emit('action', { type: 'relationship', id, action: 'support' })"
      >
        支持孩子的志向 · 20
      </button>
      <button class="soft" @click="$emit('action', { type: 'will', heir: id })">
        指定
      </button></template
    >
    <button class="primary" :disabled="!eligible" @click="$emit('inherit', id)">接班</button>
  </div>
  <div v-if="!first" class="note">目前没有可以接班的子女。单身与不育儿也有完整的人生结局。</div>
</template>
