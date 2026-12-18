import SavePanel from './components/SavePanel.vue'
import Title from './components/Title.vue'
import Casting from './components/Casting.vue'
import Rules from './components/Rules.vue'
export default function installUi(reel) {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)]
  const key = 'cn.reel90.v4.'
  function read(k, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key + k)) ?? fallback
    } catch {
      return fallback
    }
  }
  function write(k, value) {
    try {
      localStorage.setItem(key + k, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  }
  let screenMode = 'main',
    ratio = 1,
    page = '',
    callbacks = [],
    uid = 0,
    delay,
    tabKey = 'self',
    draft,
    rew = null
  function I(i, size = 22) {
    return (
      '<svg aria-hidden="true" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
      (reel.IC[i] || reel.IC.star) +
      '</svg>'
    )
  }
  function B(content, fn, cls = '', disable = false, title = '') {
    let j = ++uid
    callbacks[j] = fn
    return (
      '<button data-key="' +
      j +
      '" class="' +
      cls +
      '" ' +
      (disable ? 'disabled' : '') +
      (title ? ' title="' + reel.esc(title) + '" aria-label="' + reel.esc(title) + '"' : '') +
      '>' +
      content +
      '</button>'
    )
  }
  const ib = (icon, fn, name, cl = '') => B(I(icon), fn, 'icon ' + cl, false, name),
    money = (n) => (Math.abs(n) > 9999999 ? (n / 1e4).toFixed(1) + ' 万' : reel.fmt(n))
  document.addEventListener('click', (e) => {
    let b = e.target.closest('button[data-key]')
    if (!b || b.disabled) return
    let fn = callbacks[b.dataset.key]
    if (fn) {
      reel.beep(622, 0.16, 0.024)
      fn()
    }
  })
  function fit() {
    let root = $('#root')
    ratio = Math.min(innerWidth / 1536, innerHeight / 854)
    let h = innerHeight / ratio
    root.style.width = innerWidth / ratio + 'px'
    let rw = innerWidth / ratio
    let stageW = Math.max(rw * 1.165, h * 1.64)
    let stageH = Math.max(h * 1.16, stageW / 2.04)
    root.style.setProperty('--stageW', stageW + 'px')
    root.style.setProperty('--stageH', stageH + 'px')
    root.style.height = h + 'px'
    root.style.transform = 'translate(-50%,-50%) scale(' + ratio + ')'
    if ($('.story')) reel.markOpening()
  }
  window.addEventListener('resize', fit)
  fit()
  function toast(t) {
    if (!t) return
    let el = $('#toast')
    el.textContent = t
    el.className = 'shown'
    clearTimeout(delay)
    delay = setTimeout(() => (el.className = ''), 3250)
  }
  const L = (s, cl = '') => '<span class="tag ' + cl + '">' + s + '</span>',
    hr = '<div class="hr"></div>'
  function frame(body, k, mode = 'main') {
    reel.cancelAuto()
    reel.release('#overlay')
    scheduleCleanup()
    if (mode !== 'game') $('#root').classList.remove('focusMode')
    $('#toast').className = ''
    $('main').inert = false
    screenMode = mode
    reel.moveDone = null
    $('#overlay').innerHTML = ''
    page = ''
    reel.release('main')
    $('main').className = mode
    $('main').innerHTML = body
    reel.drawBack(k)
    if (mode !== 'game') reel.resetPan()
  }
  let cleanScheduled = false
  function scheduleCleanup() {
    if (cleanScheduled || uid < 500) return
    cleanScheduled = true
    queueMicrotask(() => {
      let next = {}
      $$('button[data-key]').forEach((b) => (next[b.dataset.key] = callbacks[b.dataset.key]))
      callbacks = next
      cleanScheduled = false
    })
  }
  function modal(title, content, icon = 'film', size = '', ret = null) {
    reel.cancelAuto()
    reel.release('#overlay')
    scheduleCleanup()
    let same = page === title,
      article = $('.sheet article'),
      top = same && article ? article.scrollTop : 0,
      old = same && article?.contains(document.activeElement) ? document.activeElement : null
    $('#toast').className = ''
    $('main').inert = true
    page = title
    reel.moveDone = null
    $('#overlay').innerHTML =
      '<div class="scrim"><section role="dialog" aria-modal="true" aria-label="' +
      reel.esc(title) +
      '" class="sheet ' +
      size +
      '"><header><h2>' +
      reel.getDialogArt(title, icon) +
      title +
      '</h2><div class="row">' +
      (ret ? B(I('arrow-left', 17) + ' 返回', ret, 'link') : '') +
      ib('x', closePanel, '关闭') +
      '</div></header><article>' +
      content +
      '</article></section></div>'
    if (
      same &&
      article?.querySelector('.tabs .on')?.textContent !== $('.sheet .tabs .on')?.textContent
    )
      top = 0
    reel.dialogUX(top, old)
    $('.scrim').onpointerdown = (e) => {
      if (e.target.className === 'scrim') closePanel()
    }
  }
  function componentDialog(title, component, props, icon, size, back) {
    modal(title, '', icon, size, back)
    reel.mount('.sheet article', component, props)
    reel.sheetMoved()
  }
  function closePanel() {
    if (reel.application.status() === 'importing') return
    if (page === '导入整份备份') reel.application.dispatch({ type: 'cancelImport' })
    reel.release('#overlay')
    let discarded =
      page === '生活计划' &&
      draft &&
      (draft.join() != reel.g.plan.join() || reel.studying !== reel.g.focus)
    $('main').inert = false
    page = ''
    $('#overlay').innerHTML = ''
    if (screenMode === 'game') reel.paint()
    if (discarded) toast('未保存这次调整，仍按原计划生活')
  }
  function confirmIt(title, desc, act, back = null) {
    modal(
      title,
      '<p>' +
        desc +
        '</p><div class="row end">' +
        B('取消', back || closePanel, 'soft') +
        B('确定', act, 'primary') +
        '</div>',
      'circle-alert',
      'tiny',
    )
  }
  function save() {
    if (reel.g) reel.application.commit()
  }
  function protectedAction(action) {
    const reason = reel.application.blocked() ?? reel.application.protection()
    if (!reason) return action()
    modal(
      '保护当前进度',
      '<p>' + reason + '</p>' + B('取消', closePanel, 'soft'),
      'circle-alert',
      'tiny',
    )
  }
  function loadSlot(slot) {
    const resume = () => {
      if (reel.slot !== slot) {
        const result = reel.application.dispatch({ type: 'load', slot })
        if (!result.applied) return toast(result.reason)
      }
      reel.sceneKey = ''
      reel.paint()
    }
    if (reel.slot === slot && reel.g) return resume()
    protectedAction(resume)
  }
  async function retrySave() {
    const load = reel.application.status() === 'unreadable'
    const result = reel.application.dispatch({ type: 'retry' })
    if (!result.applied) return toast(result.reason)
    await reel.application.idle()
    if (load && reel.application.status() === 'saved') main()
    if (page === '保护当前进度' && reel.application.status() === 'saved') closePanel()
  }
  function tools() {
    return {
      audio: reel.toggleSound,
      async fullscreen() {
        try {
          if (document.fullscreenElement) await document.exitFullscreen()
          else await document.documentElement.requestFullscreen()
        } catch {
          toast('请使用浏览器全屏功能')
        }
      },
      saves,
      help,
      settings: reel.settings,
    }
  }
  function main() {
    const last = reel.slot
    const life = reel.g
    frame('', 'cover')
    reel.mount('main', Title, {
      tools: tools(),
      runs: reel.meta.runs.length,
      resume: life ? life.name + ' · ' + (life.born + life.a) : undefined,
      onResume: () => loadSlot(last),
      onStart: () => protectedAction(() => casting()),
      onLibrary: () => (reel.application.blocked() ? saves() : reel.library()),
    })
  }
  function help() {
    modal(
      '游玩指南',
      `<div class="note"><b>从第一卷底片开始</b><p>点故事里的选项做决定。每年的空闲精力可以留给兴趣、朋友或小生意，花不完也没关系。按空格到下一年，按 N 到下一件事。按 A 开关自动快进，做决定后有 3 秒可打断。成长回顾可用空格翻过，也可到手记重读。遇到选择、来信或待办会停下。寿命受年龄、生活方式与偶然事件影响。按 M 打开地图，按 L 查看来信。</p></div>` +
        [
          [
            'mouse-pointer-2',
            '在场景里走走',
            '点地面走动，点带图标的物件互动，点人物看近况。滚轮缩放，放大后拖动平移。左下角的相机可以切换昼夜、隐藏标记。点击地面收起剧情，点右侧信封重新展开。家里能翻照片找对子，校园有黑板挑战，10 岁起能接线和拼单，20 岁起去市区试试换乘。',
          ],
          [
            'sliders-horizontal',
            '计划和专长',
            '每月按 100 份时间自动经营，探索使用另一份精力。可选次数批量练习，技能会逐级解锁。先在「计划」选专长，6 岁起重点积累功课，18 岁决定是否深造。',
          ],
          [
            'briefcase-business',
            '谋生与经营',
            '工作和开店可以同时进行。毕业后去事业求职。取消勾选「只看可入职」查看进修与考核要求。每月开销不足自动记债，有收入后自动还款。工资、消费、房产和市场均为游戏模型，不代表史实。',
          ],
          [
            'users',
            '身边的人',
            '点开「关系」联系旧友。关系会随时间变化。成年人可自愿恋爱、成家、共同抚育孩子。孩子有自己的志向。退休或人生结束时，可在「家庭与传承」让成年子女接班。',
          ],
          [
            'mail',
            '来信与承诺',
            '按 L 打开来信，点「回复」决定是否赴约、借钱、合伙或婉拒。到期没有回应可能失去机会。普通近况只作记录，可在「我的 → 人生安排」设置自动归档。星标朋友会优先提醒。',
          ],
          [
            'trending-up',
            '钱与机会',
            '在「资产 → 投资组合」输入整元金额或按比例交易，定投可以留出备用金。喜欢经营可收购公司，在「品质生活」里也能改造旧厂、设奖学金或买房车。带风险的选择可能亏钱或留下债务，结算后展开原因查看。',
          ],
          [
            'film',
            '重映',
            '片尾获得阅历，解锁出身、剧本、身份和记忆。从出生开始最多记录 6 个年龄岔路，片库可重映最近完成的一生。每条岔路可重新走出结局。',
          ],
          [
            'save',
            '离线保存',
            '每次选择后自动写入当前档位。不同浏览器、本地文件位置可能使用不同存储。换设备、移动文件或清缓存前请导出备份。',
          ],
          [
            'gamepad-2',
            '键盘',
            '1 – 9 按编号选择　M 城市　L 来信　空格 下一年／拍画片／翻过回顾　N 下一件事　A 自动快进　P 计划　R 关系　S 存档　F 沉浸模式　Esc 关闭窗口或暂停。音乐在右上角打开。',
          ],
        ]
          .map(([i, t, b]) => '<h3>' + I(i) + t + '</h3><p>' + b + '</p>')
          .join(''),
      'circle-help',
      'small',
    )
  }
  function exportData() {
    const data = reel.application.backup()
    if (!data) return toast('存档读取不完整，无法导出整份备份')
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.download = '人生重映-存档-' + Date.now() + '.json'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  $('#file').onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    let json
    try {
      if (file.size > 32_000_000) return toast('备份超过 32 MB，未替换本地进度')
      json = await file.text()
    } catch {
      return toast('无法读取这份备份，请选择本游戏导出的 JSON 文件')
    }
    if (page !== '我的存档') return
    const { reason, preview } = reel.application.dispatch({ type: 'previewImport', json })
    if (!preview) return toast(reason)
    confirmIt(
      '导入整份备份',
      '将替换当前三个档位、全部岔路、人生片库和上次使用的档位。旧版自动存档不受影响。<br>导入后依次为 ' +
        preview.names.map((n) => reel.esc(n || '空白')).join('、') +
        '。',
      async () => {
        const result = reel.application.dispatch({ type: 'import', token: preview.token })
        if (!result.applied) return toast(result.reason)
        await reel.application.idle()
        if (reel.application.status() !== 'saved') {
          saves()
          return toast('导入中止，已保留原有进度')
        }
        main()
        toast('三卷存档和片库已恢复')
      },
      () => {
        reel.application.dispatch({ type: 'cancelImport' })
        saves()
      },
    )
  }
  function saves() {
    const data = reel.application.backup()
    componentDialog(
      '我的存档',
      SavePanel,
      {
        data,
        models:
          data?.slots.map((item) =>
            item ? reel.modelId({ f: item.g.f, offset: item.g.a - (reel.g?.a ?? 0) }) : 0,
          ) ?? [],
        playing: screenMode === 'game' || screenMode === 'ending',
        onLoad: loadSlot,
        onCopy(slot) {
          protectedAction(() => {
            const overwrite = !!data.slots[slot - 1]
            const copy = () => {
              const result = reel.application.dispatch({ type: 'copy', slot, overwrite })
              if (!result.applied) return toast(result.reason)
              saves()
            }
            if (overwrite) confirmIt('覆盖第 ' + slot + ' 卷', '会替换这里的旧进度。', copy, saves)
            else copy()
          })
        },
        onImport: () => protectedAction(() => $('#file').click()),
        onExport: exportData,
        onTitle: () => protectedAction(main),
        onForks: () => reel.chooseFork(reel.forks),
      },
      'archive',
      'small',
    )
  }
  const freshSlot = (data) => [1, 2, 3].find((i) => !data.slots[i - 1]) || reel.slot
  function casting(extra = null) {
    const data = reel.application.backup()
    if (!data || reel.application.protection()) return protectedAction(() => casting(extra))
    let e = reel.meta.xp,
      seed = reel.random().toString(32).slice(2, 10)
    const unlocked = Math.floor(e / 2)
    const list = extra
      ? [extra.o]
      : reel
          .shuffle(
            Array.from({ length: Math.min(9, 3 + unlocked) }, (_, i) => i),
            seed,
          )
          .slice(0, 3)
    const initial = {
      seed,
      o: list[0],
      f: 0,
      mode: 0,
      gift: Math.floor(reel.rand(seed) * 6),
      danger: 1,
      free: 0,
      approach: 1,
      challenge: 0,
      quest: 0,
      begin: 0,
      name:
        reel.origins[list[0]][9] + reel.pick(['小满', '向阳', '一鸣', '晓雨', '远', '安安'], seed),
      memory: reel.meta.runs.length ? 1 : 0,
      choice: freshSlot(data),
      ...extra,
    }
    frame('', 'cover', 'casting')
    reel.mount('main', Casting, {
      initial,
      xp: e,
      families: list.map((id) => {
        const [title, place, a, b, story, family, field, , art, surname] = reel.origins[id]
        return {
          id,
          title,
          place,
          work: a + ' × ' + b,
          story,
          family,
          industry: reel.industry(field),
          art,
          surname,
        }
      }),
      gifts: reel.gifts.slice(0, 6 + unlocked),
      quests: reel.challenges
        .slice(0, Math.min(7, 3 + unlocked))
        .map(([title, description]) => [title, description]),
      times: reel.times,
      relics: reel.relics.slice(0, 4 + unlocked),
      slots: [1, 2, 3].map((i) => '第 ' + i + ' 卷' + (data.slots[i - 1] ? ' · 已用' : '')),
      dangers: reel.dangerNames,
      edit(rules, saveRules) {
        componentDialog(
          '这一生的规则',
          Rules,
          {
            initial: rules,
            dangers: reel.dangerNames,
            approaches: reel.presets3.map((p) => p.label),
            scenarios: e ? reel.scenarios.slice(0, 2 + unlocked) : [],
            onSave(draft) {
              saveRules(draft)
              closePanel()
            },
          },
          'dices',
          'small',
        )
      },
      onBack: main,
      onBegin: begin,
    })
  }
  function begin({ choice, ...d }) {
    if (!d.name.trim()) {
      toast('先为主角取一个中文、字母或数字名字')
      return
    }
    const overwrite = !!reel.application.backup()?.slots[choice - 1]
    const act = () => {
      const result = reel.application.dispatch({ type: 'start', hero: d, slot: choice, overwrite })
      if (!result.applied) return toast(result.reason)
      reel.sceneKey = ''
      reel.paint(result.alerts)
    }
    overwrite
      ? confirmIt(
          '替换第 ' + choice + ' 卷？',
          '此存档已有一段人生。你也可以取消后改选档位，或先导出备份。',
          act,
        )
      : act()
  }
  Object.assign(reel, {
    $,
    $$,
    key,
    read,
    write,
    I,
    B,
    ib,
    money,
    fit,
    toast,
    L,
    hr,
    frame,
    scheduleCleanup,
    modal,
    componentDialog,
    closePanel,
    confirmIt,
    save,
    protectedAction,
    retrySave,
    loadSlot,
    main,
    help,
    exportData,
    saves,
    casting,
    tools,
    begin,
  })
  Object.defineProperties(reel, {
    screenMode: {
      get: () => screenMode,
      set: (value) => {
        screenMode = value
      },
    },
    ratio: {
      get: () => ratio,
      set: (value) => {
        ratio = value
      },
    },
    page: {
      get: () => page,
      set: (value) => {
        page = value
      },
    },
    callbacks: {
      get: () => callbacks,
      set: (value) => {
        callbacks = value
      },
    },
    uid: {
      get: () => uid,
      set: (value) => {
        uid = value
      },
    },
    delay: {
      get: () => delay,
      set: (value) => {
        delay = value
      },
    },
    tabKey: {
      get: () => tabKey,
      set: (value) => {
        tabKey = value
      },
    },
    draft: {
      get: () => draft,
      set: (value) => {
        draft = value
      },
    },
    rew: {
      get: () => rew,
      set: (value) => {
        rew = value
      },
    },
    cleanScheduled: {
      get: () => cleanScheduled,
      set: (value) => {
        cleanScheduled = value
      },
    },
  })
}
