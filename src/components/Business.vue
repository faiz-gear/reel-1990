<script setup lang="ts">
import { computed, ref } from 'vue'
import { ART } from '../art.ts'
import CareerTabs from './CareerTabs.vue'
import Icon from './Icon.vue'
import { yuan, signed } from './money'
import type { Life, Snapshot } from '../core/model'
import type { Catalog } from '../core/catalog'
import type { accountView } from '../core/accounts'
import type { BusinessOperation } from '../core/business'
const props = defineProps<{
  view: string
  g: Snapshot<Life>
  accounts: NonNullable<ReturnType<typeof accountView>>
  stores: Catalog['stores']
  skills: string[]
  modes: string[]
  tiers: string[]
  partners: number[]
  index: number
}>()
const emit = defineEmits<{
  open: [view: string, index?: number]
  action: [operation: BusinessOperation, title?: string, description?: string]
}>()
const { g, stores, tiers } = props
const b = g.biz
const shop = props.accounts.shop
const selected = stores[props.index]
const mode = ref(0)
const deals = computed(() => props.accounts.branches.map((offers) => offers[mode.value]))
function adjust(field: 'mode' | 'price' | 'staff' | 'ad' | 'quality', value: number) {
  emit('action', { type: 'manage', field, value })
}
const holdings = g.holdings.map((b, index) => ({ b, index, ...props.accounts.holdings[index] }))
function act(index: number, action: 'repair' | 'manager' | 'sell' | 'expand') {
  const { b, fee, price } = holdings[index]
  const op = { type: 'holding', index, action, name: b.name! } as const
  if (action === 'sell') emit('action', op, '确认转让？', '扣除交易费用后到账 ' + yuan(price))
  else if (action === 'expand' && !b.type)
    emit(
      'action',
      op,
      '准备进入' + tiers[b.stage + 1] + '阶段？',
      b.stage === 4
        ? '让出所持股权的 30%，引入新资本。'
        : '投入 ' + yuan(fee) + '。扩张失利将损失这笔资金。',
    )
  else emit('action', op)
}
</script>
<template>
  <CareerTabs v-if="view === 'biz' || view === 'group'" :view @open="emit('open', $event)" />
  <template v-if="view === 'group'">
    <div class="fundhead">
      <section>
        <small>持有权益与房产</small><b>{{ yuan(accounts.equity) }}</b>
      </section>
      <section>
        <small>本月净收入</small><b>{{ signed(accounts.income) }}</b>
      </section>
      <button class="primary" @click="emit('open', 'deals')">投资新项目</button>
    </div>
    <p>每家公司每年可尝试扩张一次，失利会暂时亏损。委托经理人可以减少亲自投入的时间。</p>
    <div v-for="{ b: h, index: i, value, fee, repair, expand } in holdings" :key="i" class="item">
      <div class="fill">
        <b>{{ h.name }} · {{ h.type ? '出租房产' : tiers[h.stage] }}</b>
        <small
          >权益 {{ yuan(value) }}　{{
            h.crisis
              ? '经营危机'
              : h.type
                ? h.city
                : '持股 ' + Math.round((h.partnerShare || 1) * 100) + '%'
          }}</small
        >
      </div>
      <template v-if="!h.type">
        <button
          v-if="h.crisis"
          class="primary"
          :disabled="!!repair"
          :title="repair ?? undefined"
          @click="act(i, 'repair')"
        >
          整顿 {{ yuan(fee) }}
        </button>
        <button
          v-else-if="h.stage < 6"
          class="primary"
          :disabled="!!expand"
          :title="expand ?? undefined"
          @click="act(i, 'expand')"
        >
          {{ h.stage === 4 ? '融资让股' : h.stage === 5 ? '准备上市' : '扩张' }}
        </button>
        <button class="soft" @click="act(i, 'manager')">
          {{ h.auto ? '改为自管' : '委托经理' }}
        </button>
      </template>
      <button class="soft" @click="act(i, 'sell')">转让</button>
    </div>
    <div v-if="!holdings.length" class="note">
      在经营自己的店铺之外，还能收购其他公司、开分店或只持有一部分股权。
    </div>
  </template>
  <template v-else-if="view === 'deals'">
    <div class="tabs">
      <button
        v-for="(label, i) in ['开设分店', '收购公司', '合资持股']"
        :key="i"
        :class="{ on: i === mode }"
        @click="mode = i"
      >
        {{ label }}
      </button>
    </div>
    <p>
      可用现金 {{ yuan(g.cash) }}　·　{{
        [
          '从一家门店起步，逐年扩大规模。',
          '接手一家有管理团队的公司。',
          '持股三分之一，按股份分享经营收益。',
        ][mode]
      }}
    </p>
    <div v-for="({ name, price, reason }, i) in deals" :key="name" class="item">
      <div class="fill">
        <b>{{ name }}</b><small>投入 {{ yuan(price) }}</small>
      </div>
      <button
        class="primary"
        :disabled="!!reason"
        @click="
          emit(
            'action',
            { type: 'branch', index: i, mode },
            '投资' + name + '？',
            '本次支付 ' + yuan(price) + '。经营可能亏损。',
          )
        "
      >
        {{ reason || '投资' }}
      </button>
    </div></template
  >
  <template v-else-if="view === 'prepareStore'">
    <p>
      熟悉的伙伴能承担 30% 资金，也分享 30% 的损益。{{
        skills[selected[2]]
      }}技能会影响收入。选择后立即开业，计划切换为「多赚一点」。
    </p>
    <button class="primary" @click="emit('action', { type: 'store', index })">
      独资开店　{{ yuan(selected[1]) }}
    </button>
    <div class="hr"></div>
    <div v-for="id in partners" :key="id" class="item">
      <div class="fill">
        <b>{{ g.people[id].name }}</b><small
          >{{ g.people[id].career }} · {{ g.people[id].person }}</small
        >
      </div>
      <button class="soft" @click="emit('action', { type: 'store', index, partner: id })">
        合伙 {{ yuan(selected[1] * 0.7) }}
      </button>
    </div>
    <p v-if="!partners.length">和身边的人建立信任，寻找合伙人。</p>
  </template>
  <template v-else-if="!b">
    <p>可支配现金 {{ yuan(g.cash) }}。开业后从下月开始结算。建议留出至少三个月生活费。</p>
    <div v-for="([name, price, skill, rent, , age], i) in stores" :key="name" class="item">
      <Icon name="store" />
      <div class="fill">
        <b>{{ name }}　{{ yuan(price) }}</b
        ><small>专长 {{ skills[skill] }} · 每月固定费用 {{ yuan(rent) }}</small>
      </div>
      <button
        class="soft"
        :disabled="g.a < age || g.cash < price"
        @click="emit('open', 'prepareStore', i)"
      >
        {{ g.a < age ? age + ' 岁开放' : g.cash < price ? '资金不足' : '筹备' }}
      </button>
    </div>
  </template>
  <template v-else>
    <div class="note trading">
      <img
        class="obj"
        :src="ART['obj_' + (['radio', 'book', 'pc', 'sprout', 'camera', 'gift'][b.kind] || 'job')]"
        width="73"
        height="73"
        alt=""
      />
      <h3>{{ stores[b.kind][0] }}　·　{{ modes[b.mode] }}</h3>
      <small
        >{{ b.partner < 0 ? '独资' : g.people[b.partner].name + ' 占股 30%' }} ·
        {{ b.staff }} 名雇员 · 累计净收益 {{ yuan(b.total) }}</small
      >
    </div>
    <div class="facts">
      <div
        v-for="[label, value] in [
          ['本月营业额', shop.earn],
          ['预计开销', shop.cost],
          ['你的损益', shop.net],
        ] as const"
        :key="label"
        class="fact"
      >
        <small>{{ label }}</small><strong>{{ yuan(value) }}</strong>
      </div>
    </div>
    <div class="wrap">
      <button
        v-for="(label, i) in modes"
        :key="label"
        :class="b.mode === i ? 'primary' : 'soft'"
        @click="adjust('mode', i)"
      >
        {{ label }}
      </button>
    </div>
    <p>
      {{
        [
          '亲自管理品质、营销、定价和员工。每月多消耗少量心力。',
          '店长维护品质，你负责定价、预算与招聘。',
          '店长维护品质与客源，收取管理费。你负责预算。',
          '留给团队三分之一利润。店长负责日常运营。',
        ][b.mode]
      }}
    </p>
    <div class="item">
      <div class="fill">
        <b class="company"
          >品质 {{ Math.round(b.quality)
          }}<span class="bar"><i :style="{ width: b.quality + '%' }"></i></span> 知名度
          {{ Math.round(b.reach) }}<span class="bar"><i :style="{ width: b.reach + '%' }"></i></span
        ></b>
        <small>每月副业时间不足 10 份时，亲自经营收入会减少。</small>
      </div>
      <button
        class="soft"
        :disabled="b.mode !== 0 || g.cash < 500 || b.quality >= 100"
        @click="adjust('quality', Math.min(100, b.quality + 8))"
      >
        研发 ¥500
      </button>
    </div>
    <div class="item">
      <div class="fill">
        <b>团队 · {{ b.staff }} 人</b><small>每人每月 ¥1,750 · 雇用成本 ¥800</small>
      </div>
      <button
        class="soft"
        :disabled="b.mode >= 2 || b.staff >= 12 || g.cash < 800"
        @click="adjust('staff', b.staff + 1)"
      >
        招人
      </button>
      <button
        class="link"
        :disabled="b.mode >= 2 || !b.staff"
        @click="adjust('staff', b.staff - 1)"
      >
        减员
      </button>
    </div>
    <div class="item">
      <div class="fill"><b>营销预算</b><small>每月扣除</small></div>
      <button
        v-for="n in [0, 500, 1500]"
        :key="n"
        :disabled="b.mode === 3"
        :class="b.ad === n ? 'primary' : 'soft'"
        @click="adjust('ad', n)"
      >
        {{ yuan(n) }}
      </button>
    </div>
    <div class="item">
      <div class="fill"><b>定价策略</b><small>价格和成本比例同步变化</small></div>
      <button
        v-for="(label, i) in ['薄利', '常规', '精品']"
        :key="i"
        :disabled="b.mode >= 2"
        :class="b.price === i ? 'primary' : 'soft'"
        @click="adjust('price', i)"
      >
        {{ label }}
      </button>
    </div>
    <button
      class="link"
      @click="
        emit(
          'action',
          { type: 'sellStore' },
          '结束经营？',
          '设备折价收回部分启动资金，保留人脉和经验。',
        )
      "
    >
      转让生意
    </button>
  </template>
</template>
