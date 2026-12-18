<script setup lang="ts">
import { ref } from 'vue'
import { ART } from 'virtual:reel-assets'
import AccountTabs from './AccountTabs.vue'
import { yuan } from './money'
import type { Life, Snapshot } from '../core/model'
import type { Catalog } from '../core/catalog'
import type { BusinessOperation, Enterprise } from '../core/business'
import type { accountView, AssetOperation } from '../core/accounts'
const props = defineProps<{
  g: Snapshot<Life>
  view: string
  accounts: NonNullable<ReturnType<typeof accountView>>
  items: Catalog['items']
  lifestyles: Enterprise['lifestyles']
}>()
const emit = defineEmits<{
  action: [op: AssetOperation | BusinessOperation, title?: string, description?: string]
  open: [view: string]
  visit: [scene: string]
}>()
const { g, items, accounts } = props
const { finance: f, total, housing } = accounts
const available = items.filter((it, i) => !g.items.includes(i) && it.age < 18)
const next = available.find((it) => it.age >= g.a) || available.at(-1)
const costs: [string, number][] = [
  ['工资或退休金', f.w],
  ['家里补贴', f.hand],
  ['副业与版税', f.side + f.roy],
  ['经营损益', f.biz],
  ['生活开支', -f.living],
  ['自动还款', -f.pay],
  ['当月利息', -f.interest],
]
const scale = Math.max(1, ...costs.map((c) => Math.abs(c[1])))
const points = [...(g.wealth || []).slice(-11), [g.a, Math.round(total)]]
const high = Math.max(1, ...points.map((p) => p[1])),
  low = Math.min(0, ...points.map((p) => p[1]))
const mapY = (v: number) => 143 - ((v - low) * 118) / (high - low)
const series = points.map(([age, v], i) => ({
  year: g.born + age,
  value: v,
  x: 13 + (i * 300) / Math.max(1, points.length - 1),
  y: mapY(v),
}))
const path = series.map((p) => p.x + ' ' + p.y).join(' L')
const latest = series.at(-1)!
const selected = ref(latest)
const luxuries = props.lifestyles.map(([name, price, fee, description, scene], i) => ({
  name,
  price,
  fee,
  description,
  scene,
  own: g.style.includes(name) && i !== 9,
}))
function reason(i: number) {
  const item = items[i]
  return g.items.includes(i)
    ? '已拥有'
    : g.a < item.age
      ? item.age + ' 岁解锁'
      : g.cash < item.price
        ? '现金不足'
        : ''
}
</script>
<template>
  <template v-if="view === 'city'">
    <p>搬家花费 1200 元和 20 精力，影响收入和生活成本。远方的朋友仍可以保持联系。</p>
    <div v-for="(city, i) in accounts.cities" :key="city" class="item">
      <div class="fill">
        <b>{{ city }}</b><small>{{ i ? '异乡' : '故乡' }}</small>
      </div>
      <button
        class="soft"
        :disabled="city === g.city || g.cash < 1200 || g.energy < 20 || g.a < 18"
        @click="emit('action', { type: 'move', city })"
      >
        {{ g.city === city ? '现居' : '搬去这里' }}
      </button>
    </div>
  </template>
  <template v-else>
    <AccountTabs :view :g :total @open="emit('open', $event)" />
    <template v-if="view === 'shop'">
      <div v-for="(it, i) in items" :key="it.name" class="item">
        <img
          v-if="ART['obj_' + it.icon]"
          class="obj"
          :src="ART['obj_' + it.icon]"
          width="48"
          height="48"
          alt=""
        />
        <div class="fill">
          <b>{{ it.name }}　{{ yuan(it.price) }}</b
          ><small>{{ it.description }}</small>
        </div>
        <button
          class="soft"
          :disabled="!!reason(i)"
          @click="emit('action', { type: 'item', index: i })"
        >
          {{ reason(i) || '购买' }}
        </button>
      </div>
    </template>
    <template v-else-if="view === 'life'">
      <p>把手里的钱换成自己的时间、空间和新机会。部分房屋可出租，资产交易在「旗下资产」管理。</p>
      <div class="grid2">
        <section v-for="(x, i) in luxuries" :key="x.name" class="lux">
          <div :style="{ backgroundImage: 'url(' + ART[x.scene] + ')' }">
            <span class="tag">{{ x.name }}</span>
          </div>
          <p>
            {{ x.description
            }}<small>{{ yuan(x.price) }}{{ x.fee ? ' · 每月维护 ' + yuan(x.fee) : '' }}</small>
          </p>
          <button v-if="x.own" class="soft" @click="emit('visit', x.scene)">前往</button>
          <button
            v-else
            :class="g.cash < x.price ? 'soft' : 'primary'"
            :disabled="g.cash < x.price"
            @click="
              emit(
                'action',
                { type: 'lifestyle', index: i },
                '确认支出？',
                x.name + ' · ' + yuan(x.price) + '，每月维护 ' + yuan(x.fee) + '。',
              )
            "
          >
            {{ g.cash < x.price ? '现金不足' : '置办' }}
          </button>
        </section>
      </div>
    </template>
    <template v-else-if="g.a < 18">
      <div class="personal changeJar">
        <img class="obj" :src="ART.obj_asset" width="110" height="110" alt="" />
        <div class="fill">
          <small>手头的零花钱</small>
          <h3>{{ yuan(g.cash) }}</h3>
          <div>
            {{
              g.a < 6
                ? '满 6 岁后，每月会有家里给的零花钱。'
                : '家里每月补贴 ' +
                  yuan(f.hand) +
                  (g.a < 16
                    ? '　·　16 岁起可以尝试副业。'
                    : '　·　副业和版税 ' + yuan(f.side + f.roy))
            }}
          </div>
        </div>
      </div>
      <div v-if="next" class="note mission">
        <img class="obj" :src="ART['obj_' + next.icon]" width="73" height="73" alt="" />
        <div class="fill">
          <b>{{ next.name }}　{{ yuan(next.price) }}</b>
          <div class="bar">
            <i :style="{ width: Math.min(100, (g.cash / next.price) * 100) + '%' }"></i>
          </div>
          <small
            >{{ next.age }} 岁可以置办，{{
              g.cash >= next.price ? '已经攒够了。' : '还差 ' + yuan(next.price - g.cash) + '。'
            }}</small
          >
        </div>
        <button class="soft" @click="emit('open', 'shop')">去小卖部</button>
      </div>
      <small>每月结余 {{ yuan(f.net) }}　·　负债 {{ yuan(g.debt) }}</small>
    </template>
    <template v-else>
      <div class="ledger">
        <div>
          <div class="row spread">
            <b>预计每月结余</b><b :class="{ deficit: f.net < 0 }">{{ yuan(f.net) }}</b>
          </div>
          <div v-for="[label, n] in costs" :key="label" class="breakdown">
            <span>{{ label }}</span>
            <div>
              <div class="bar" :class="{ bad: n < 0 }">
                <i :style="{ width: (100 * Math.abs(n)) / scale + '%' }"></i>
              </div>
            </div>
            <b :class="{ deficit: n < 0 }">{{ n > 0 ? '+' : '' }}{{ n }}</b>
          </div>
        </div>
        <div>
          <b>净资产走势</b
          ><small id="chartValue">{{ selected.year }} 年　{{ yuan(selected.value) }}</small>
          <div v-if="series.length === 1" class="noGraph">
            <img class="obj" :src="ART.obj_asset" width="112" height="112" alt="" /><small
              >跨年后开始记录资产变化</small
            >
          </div>
          <svg
            v-else
            class="balance"
            role="img"
            aria-label="净资产变化"
            width="100%"
            viewBox="0 0 326 177"
          >
            <defs>
              <linearGradient id="wash" x2="0" y2="1">
                <stop stop-color="#419177" stop-opacity=".46" />
                <stop offset="1" stop-color="#5a9a6d" stop-opacity=".05" />
              </linearGradient>
            </defs>
            <path
              v-for="y in [25, 64, 103, 143]"
              :key="y"
              :d="'M13 ' + y + 'H313'"
              stroke="#cbbda2"
              stroke-dasharray="3 4"
            />
            <path :d="'M13 143 L' + path + ' L313 143Z'" fill="url(#wash)" />
            <path :d="'M13 ' + mapY(0) + 'H313'" stroke="#ac8055" opacity=".7" />
            <path :d="'M' + path" fill="none" stroke="#227766" stroke-width="3" />
            <g
              v-for="(point, i) in series"
              :key="i"
              tabindex="0"
              :aria-label="point.year + '年 ' + yuan(point.value)"
              @focus="selected = point"
              @mouseenter="selected = point"
              @blur="selected = latest"
              @mouseleave="selected = latest"
            >
              <circle
                :cx="point.x"
                :cy="point.y"
                r="4"
                fill="#fff4c8"
                stroke="#226254"
                stroke-width="2"
              />
              <rect :x="point.x - 13" y="4" width="26" height="144" fill="transparent" />
            </g>
            <text x="0" y="171">{{ series[0].year }}</text>
            <text x="326" y="171" text-anchor="end">{{ latest.year }}</text>
          </svg>
        </div>
      </div>
      <small
        >新债按月计息
        0.29%，旧债不追溯。生活开支含抚育、保险与每月维护费。旗下资产按持有权益估值。</small
      >
      <button
        v-if="g.debt"
        class="soft"
        :disabled="!g.cash"
        @click="emit('action', { type: 'repay' })"
      >
        用可用现金提前还债
      </button>
      <div v-if="g.house" class="item">
        <div class="fill">
          <b>{{ g.house.city }} · 自有住房</b><small>估值 {{ yuan(g.house.value) }}</small>
        </div>
        <button
          class="soft"
          @click="
            emit(
              'action',
              { type: 'housing', buy: false },
              '出售房产？',
              '按估值结算，原有债务仍需偿还。',
            )
          "
        >
          出售
        </button>
      </div>
      <div v-else class="item">
        <div class="fill">
          <b>{{ g.city }} · 买房</b
          ><small
            >总价 {{ yuan(housing.price) }}　首付 {{ yuan(housing.down) }}，余额计入负债</small
          >
        </div>
        <button
          class="soft"
          :disabled="g.cash < housing.down"
          @click="
            emit(
              'action',
              { type: 'housing', buy: true },
              '购置住房',
              '首付 ' +
                yuan(housing.down) +
                '，将增加 ' +
                yuan(housing.price - housing.down) +
                ' 债务。',
            )
          "
        >
          买下
        </button>
      </div>
    </template>
  </template>
</template>
