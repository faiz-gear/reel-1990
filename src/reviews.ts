import GrowthReview from './components/GrowthReview.vue'
import type { Reel } from './screens'
export default function installReviews(reel: Reel) {
  function reviewPeriod(history = false) {
    const t = reel.g.review
    if (!t) return
    const infant = t.age < 3
    const notes = infant
      ? ['3 岁起执行生活计划。这段时间的成长来自家人、探索和选择。']
      : [
          '练习' + reel.industry(t.focus) + ' +' + reel.growthNumber(t.focusGain),
          t.courseGain ? reel.industry(t.major) + '专业课 +' + reel.growthNumber(t.courseGain) : '',
          t.workGain ? reel.industry(t.job) + '工作实操 +' + reel.growthNumber(t.workGain) : '',
          t.side ? '副业收入 ' + reel.yuan(t.side) : '',
          t.wages ? '工资或养老金 ' + reel.yuan(t.wages) : '',
          t.trade ? '经营净收入 ' + reel.yuan(t.trade) : '',
          t.royalties ? '作品版税 ' + reel.yuan(t.royalties) : '',
          t.payout ? '股息和租金 ' + reel.yuan(t.payout) : '',
          t.invest ? '定投与再平衡净投入 ' + reel.yuan(t.invest) : '',
          t.principal ? '偿还本金 ' + reel.yuan(t.principal) : '',
          t.interest ? '债务利息 ' + reel.yuan(t.interest) : '',
          t.spent ? '生活开支 ' + reel.yuan(t.spent) : '',
          t.slow ? t.slow + ' 个月因压力或健康影响效率' : '',
        ].filter(Boolean)
    const next = history
      ? '回到手记'
      : reel.g.done
        ? '放映片尾'
        : reel.g.story
          ? '查看决定'
          : reel.urgentMail()
            ? '查看来信'
            : '继续生活'
    const proceed = () =>
      history
        ? reel.studio.notebook()
        : !reel.g.done && !reel.g.story && reel.urgentMail()
          ? reel.panels.panel('letters')
          : reel.ui.closePanel()
    reel.ui.componentDialog(
      '成长回顾',
      GrowthReview,
      {
        t,
        next,
        name: reel.g.name,
        model: reel.render.modelId(reel.g),
        art: reel.studio.vocationalArt[t.focus],
        notes,
        colors: reel.studio.planColors,
        plans: reel.plans,
        labels: t.plan.map(
          ({ parts }) =>
            reel.studio.ribbon[reel.preset.findIndex((arr) => arr.join() === parts.join())] ||
            '自定义',
        ),
        view: reel.application.view,
        onNext: proceed,
        onExpand() {
          cancelAuto()
          reel.studio.sheetMoved()
        },
      },
      'calendar-days',
      'reviewSheet',
    )
    if (
      !history &&
      reel.studio.prefs.auto &&
      reel.g.rules.autoReview &&
      !reel.g.done &&
      !reel.urgentMail()
    ) {
      reel.ui.$('.reviewSheet article')!.addEventListener('wheel', cancelAuto, { once: true })
      countDown(reel.ui.$('.readTime'), reel.g.rules.review || 5, proceed, '秒后继续 · A 关闭自动')
    }
  }

  // Advance after a response only. Navigation, interaction and hidden tabs interrupt the countdown.
  let autoTimer = 0
  function cancelAuto() {
    const autoWasRunning = !!autoTimer
    clearInterval(autoTimer)
    autoTimer = 0
    const label = autoWasRunning ? reel.ui.$('.autoCount') : null
    if (label) label.textContent = '自动已暂停 · N 继续'
    const caption = reel.ui.$('.readTime')
    if (caption) caption.textContent = '下一幕'
  }
  function countDown(el: HTMLElement | null, seconds: number, done: () => void, label: string) {
    cancelAuto()
    const run = reel.g,
      current = reel.ui.page
    if (!el || document.hidden || !reel.saveOk) return
    const until = performance.now() + seconds * 1000
    function tick() {
      if (timer !== autoTimer) return
      if (
        !el?.isConnected ||
        run !== reel.g ||
        current !== reel.ui.page ||
        !reel.studio.prefs.auto ||
        document.hidden ||
        !reel.saveOk ||
        reel.render.stage.moving
      )
        return cancelAuto()
      const remaining = Math.ceil((until - performance.now()) / 1000)
      if (remaining <= 0) {
        cancelAuto()
        done()
      } else el.textContent = remaining + ' ' + label
    }
    const timer = window.setInterval(tick, 120)
    autoTimer = timer
    tick()
  }
  function queueNext() {
    if (
      !reel.studio.prefs.auto ||
      reel.g.story ||
      reel.g.done ||
      reel.ui.page ||
      reel.g.result?.next ||
      reel.urgentMail()
    )
      return
    countDown(reel.ui.$('.autoCount'), 3, () => reel.play.goTime(1200, true), '秒后快进 · A 关闭')
  }
  window.addEventListener('pagehide', cancelAuto)
  function toggleAuto() {
    reel.studio.prefs.auto = !reel.studio.prefs.auto
    cancelAuto()
    if (reel.ui.page === '成长回顾') {
      reel.ui.$('.readTime')!.textContent = reel.studio.prefs.auto ? '下次自动快进' : '已切回手动'
      return
    }
    if (reel.ui.page === '时间放映速度' && !reel.studio.prefs.auto) return reel.play.jump()
    reel.play.paint()
    if (reel.studio.prefs.auto) queueNext()
    reel.ui.toast(
      reel.studio.prefs.auto ? '已开启自动快进 · 遇到决定、来信或待办会停下' : '已切换为手动推进',
    )
  }
  return {
    reviewPeriod,
    cancelAuto,
    countDown,
    queueNext,
    toggleAuto,
    get autoTimer() {
      return autoTimer
    },
  }
}
