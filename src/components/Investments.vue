<script setup lang="ts">
import AccountTabs from './AccountTabs.vue'
import { computed, onMounted, ref } from 'vue'
import { yuan, signed } from './money'
import type { Life, Snapshot } from '../core/model'
import type { Order, quote as priceOrder } from '../core/trade'
import type { AssetOperation } from '../core/accounts'
type Market = {
  name: string
  risk: string
  note: string
  trend: string
  buy: string
  sell: string
  rate: number
  line: string
  up: boolean
}
const props = defineProps<{
  g: Snapshot<Life>
  total: number
  markets: Market[]
  view: 'invest' | 'flows' | 'trade' | 'strategy'
  index: number
  buy: boolean
  quote: (order: Order) => ReturnType<typeof priceOrder>
}>()
const emit = defineEmits<{
  open: [view: string, index?: number, buy?: boolean]
  submit: [op: AssetOperation, description?: string]
}>()
const { g, index, buy, markets } = props
const market = markets[index]
const op = buy ? '买入' : '卖出'
const available = buy ? g.cash : g.port[index]
const input = ref<HTMLInputElement>()
const draft = ref('')
const composing = ref(false)
onMounted(() => input.value?.focus())
const amount = computed(() => (/^\d+$/.test(draft.value.trim()) ? Number(draft.value) : 0))
const preview = computed(() => props.quote({ index, buy, amount: amount.value }))
const estimate = computed(() => {
  const q = preview.value
  if (q.reason !== null) return q.reason
  return (
    '交易后现金 ' +
    yuan(q.cash) +
    ' · 持仓 ' +
    yuan(q.value) +
    ' · 持仓成本 ' +
    yuan(q.cost) +
    (q.low ? '　低于 ' + g.reserve + ' 个月备用金目标。' : '') +
    (!buy ? '　卖出损益 ' + signed(q.profit) : '')
  )
})
function submit(e?: KeyboardEvent) {
  if (
    composing.value ||
    e?.isComposing ||
    e?.repeat ||
    e?.keyCode === 229 ||
    preview.value.reason !== null
  )
    return
  e?.preventDefault()
  const order = { type: 'trade', index, amount: amount.value, buy } as const
  emit(
    'submit',
    order,
    preview.value.confirm
      ? op + ' ' + market.name + ' ' + yuan(order.amount) + '。' + estimate.value
      : undefined,
  )
}
const reserve = ref(g.reserve),
  rebalance = ref(!!g.rules.rebalance)
const monthly = ref(g.strategy.map((v, i) => (markets[i].buy ? 0 : v)))
function schedule(now: boolean) {
  emit(
    'submit',
    {
      type: 'strategy',
      amounts: [...monthly.value],
      reserve: reserve.value,
      rebalance: rebalance.value,
      now,
    },
    now ? '按定投比例卖出超配部分，并用所得资金补齐其他持仓。' : undefined,
  )
}
const profits = g.port.map((n, i) => n - g.basis[i] + g.realized[i])
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0)
</script>
<template>
  <template v-if="view === 'trade'">
    <div class="fundhead">
      <section>
        <small>{{ buy ? '可用现金' : '可卖市值' }}</small><b>{{ yuan(available) }}</b>
      </section>
      <section>
        <small>持仓成本</small><b>{{ yuan(g.basis[index]) }}</b>
      </section>
      <svg class="quotes" viewBox="0 0 144 48">
        <polyline
          :points="market.line"
          fill="none"
          :stroke="market.up ? '#b94d2f' : '#187665'"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
      </svg>
    </div>
    <p>{{ market.risk }}风险 · {{ market.note }}{{ market.trend }}</p>
    <label class="sumInput"
      >交易金额（元）<input
        id="amount"
        ref="input"
        v-model="draft"
        type="text"
        inputmode="numeric"
        placeholder="输入任意整数金额"
        autocomplete="off"
        @compositionstart="composing = true"
        @compositionend="composing = false"
        @keydown.enter.stop="submit($event)"
    /></label>
    <div class="quickFunds">
      <button
        v-for="n in [1000, 10000, 100000, 1000000]"
        :key="n"
        class="soft"
        :disabled="n > available"
        @click="draft = String(n)"
      >
        {{ n < 10000 ? '1 千' : n / 10000 + ' 万' }}
      </button>
      <button
        v-for="n in [10, 25, 50, 100]"
        :key="n"
        class="soft"
        @click="draft = String(Math.floor((available * n) / 100))"
      >
        {{ n === 100 ? '全部' : n + '%' }}
      </button>
    </div>
    <div id="estimate" class="note" aria-live="polite">
      <span>{{ estimate }}</span>
    </div>
    <button
      class="primary wide tradeSubmit"
      :disabled="composing || preview.reason !== null"
      @click="submit()"
    >
      确认{{ op }}
    </button>
  </template>
  <template v-else-if="view === 'strategy'">
    <div class="note">
      先支付生活费、利息与还款，保留备用金。余款不足将按比例缩减当月定投，不借钱投资。年度再平衡只调整可交易的定投品种。
    </div>
    <div class="row spread">
      <label
        >备用金
        <select id="buffer" v-model.number="reserve">
          <option v-for="n in [0, 3, 6, 12]" :key="n" :value="n">{{ n }} 个月</option>
        </select></label
      ><label><input id="autoWeight" v-model="rebalance" type="checkbox" />12 月再平衡</label>
    </div>
    <div class="grid2 amounts">
      <label v-for="(m, i) in markets" :key="m.name"
        >{{ m.name
        }}<input
          v-model.number="monthly[i]"
          class="monthly"
          type="number"
          min="0"
          max="10000000000"
          :disabled="!!m.buy"
      /></label>
    </div>
    <p>每月投入金额（元） · 设为 0 即可停止。</p>
    <div class="row">
      <button class="primary" @click="schedule(false)">保存安排</button
      ><button class="soft" @click="schedule(true)">保存并立即再平衡</button>
    </div>
  </template>
  <template v-else-if="view === 'flows'">
    <div class="note">
      累计派息与租金 {{ yuan(g.yield || 0) }}　·　累计利息支出 {{ yuan(g.interestPaid) }}
    </div>
    <div v-for="([date, name, action, n], i) in g.flows" :key="i" class="item">
      <div class="fill">
        <b>{{ name }} · {{ action }}</b
        ><small>{{ date }}</small>
      </div>
      <span class="tag">{{ yuan(n) }}</span>
    </div>
    <p v-if="!g.flows.length">还没有交易记录。</p>
  </template>
  <template v-else>
    <AccountTabs :g :total :view @open="emit('open', $event)" />
    <div class="fundhead">
      <section>
        <small>持有市值</small><b>{{ yuan(sum(g.port)) }}</b>
      </section>
      <section>
        <small>累计损益 · 含分红</small><b>{{ signed(sum(profits)) }}</b>
      </section>
      <button class="primary" @click="emit('open', 'strategy')">定投与再平衡</button
      ><button class="soft" @click="emit('open', 'flows')">交易记录</button>
    </div>
    <p class="tinyPrint">按月计价 · 近 24 个月模拟走势，红涨绿跌。成本按平均持仓成本计算。</p>
    <div v-for="(m, i) in markets" :key="m.name" class="marketRow">
      <div>
        <b>{{ m.name }}</b><small
          >{{ m.risk }} · 月涨跌 {{ m.rate > 0 ? '+' : '' }}{{ m.rate }}%</small
        >
      </div>
      <svg class="quotes" viewBox="0 0 144 48">
        <polyline
          :points="m.line"
          fill="none"
          :stroke="m.up ? '#b94d2f' : '#187665'"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
      </svg>
      <div>
        <b>{{ yuan(g.port[i]) }}</b><small>损益 {{ signed(profits[i]) }}</small>
      </div>
      <button
        :class="m.buy ? 'soft' : 'primary'"
        :disabled="!!m.buy || !g.cash"
        @click="emit('open', 'trade', i, true)"
      >
        {{ m.buy || '买入' }}
      </button>
      <button
        class="soft"
        :disabled="!!m.sell || !g.port[i]"
        @click="emit('open', 'trade', i, false)"
      >
        {{ m.sell || '卖出' }}
      </button>
    </div></template
  >
</template>
