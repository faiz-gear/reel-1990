import type { AssetOperation } from './core/accounts'
import type { Reel } from './screens'
import Business from './components/Business.vue'
import Investments from './components/Investments.vue'
export default function installExchange(reel: Reel) {
  // Cash transfers only from validated numeric inputs. Quotes use completed months.
  const funds = () => reel.panels.panel('invest')
  function marketView(name: string, i: number) {
    const pts = [100]
    for (let j = -24; j < 0; j++) {
      const m = reel.g.m + j
      pts.push(
        pts.at(-1)! * (1 + reel.rateMonth(i, ((m % 12) + 12) % 12, reel.g.a + Math.floor(m / 12))),
      )
    }
    const lo = Math.min(...pts),
      hi = Math.max(...pts)
    const line = pts.map((x, j) => j * 6 + ',' + (39 - ((x - lo) * 33) / (hi - lo || 1))).join(' ')
    const last = reel.rateMonth(i, (reel.g.m + 11) % 12, reel.g.m ? reel.g.a : reel.g.a - 1)
    return {
      name,
      line,
      up: pts.at(-1)! >= 100,
      risk: reel.instruments[i][0],
      note: reel.instruments[i][5],
      rate: Math.round(last * 1000) / 10,
      buy: reel.eligibility(i, true),
      sell: reel.eligibility(i, false),
      trend:
        reel.g.memory === 2 || reel.g.gift === 6
          ? ' · 趋势预感' + (reel.market(i) > 0 ? '偏强' : '偏弱')
          : '',
    }
  }
  function portfolio(view = 'invest', index = 0, buy = true): void {
    if (!['invest', 'strategy', 'flows', 'trade'].includes(view)) return reel.panels.panel(view)
    const op = buy ? '买入' : '卖出'
    const title =
      {
        invest: '家庭账本',
        strategy: '定投与再平衡',
        flows: '最近 90 笔交易',
        trade: op + ' · ' + reel.markets[index],
      }[view] ?? '家庭账本'
    reel.ui.componentDialog(
      title,
      Investments,
      {
        g: reel.g,
        total: reel.total(),
        markets: reel.markets.map(marketView),
        index,
        buy,
        view,
        quote: reel.application.quote,
        onOpen: portfolio,
        onSubmit(
          order: Extract<AssetOperation, { type: 'trade' | 'strategy' }>,
          description?: string,
        ) {
          const run = () => {
            const result = reel.application.dispatch(
              order.type === 'trade' ? { ...order, confirmed: !!description } : order,
            )
            if (!result.applied) return reel.ui.toast(result.reason)
            funds()
            const text =
              order.type === 'trade'
                ? op + reel.markets[index] + ' ' + reel.yuan(order.amount)
                : '每月定投 ' + reel.yuan(reel.sum(order.amounts))
            reel.ui.toast([text, ...result.alerts].join(' · '))
          }
          if (description)
            reel.ui.confirmIt(
              order.type === 'trade' ? '确认这笔交易？' : '重新分配持仓？',
              description,
              run,
              () => portfolio(view, index, buy),
            )
          else run()
        },
      },
      view === 'trade' ? 'trending-up' : 'wallet',
      view === 'invest' ? '' : 'small',
      view === 'invest' ? null : funds,
    )
  }
  function businessPanel(view: string, index = 0): void {
    if (!['biz', 'group', 'deals', 'prepareStore'].includes(view)) return reel.panels.panel(view)
    const back = view === 'deals' ? 'group' : view === 'prepareStore' ? 'biz' : ''
    const title =
      view === 'deals'
        ? '投资新项目'
        : view === 'prepareStore'
          ? '筹备' + reel.stores[index][0]
          : '事业与经营'
    reel.ui.componentDialog(
      title,
      Business,
      {
        g: reel.g,
        accounts: reel.application.accounts(),
        view,
        index,
        stores: reel.stores,
        skills: reel.jobs.map((j) => j[0]),
        modes: reel.modes,
        tiers: reel.tiers,
        partners: reel.partners(),
        onAction: reel.panels.confirmAction(back || view),
        onOpen: businessPanel,
      },
      'briefcase-business',
      back ? 'small' : '',
      back ? () => reel.panels.panel(back) : null,
    )
  }
  return { funds, portfolio, businessPanel }
}
