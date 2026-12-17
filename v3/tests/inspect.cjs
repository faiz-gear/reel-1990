const assert = require('node:assert/strict')
require('./launch.cjs')(async ({ p, run, shot }) => {
  await run(
    `start({seed:'layout',name:'胡悦',f:1,o:3,gift:6,quest:1,mode:1,begin:35});g.a=54;g.job=3;g.level=3;g.cash=6000000;g.skills[3]=158;g.story=null;engage(g.people[3]);welcome(g.people[3]);welcome(g.people[3],'收养');g.people.at(-1).offset=-28;sendMail('wedding',g.people[2]);g.periodStart=growthSnapshot();paint()`,
  )
  const screens = {
    family: 'familyDesk()',
    group: "panel('group')",
    profile: 'profile(g.spouse)',
    job: "panel('job')",
    projects: "panel('projects')",
    lux: "panel('life')",
    plan: "panel('plan')",
    health: 'clinic()',
    strategy: 'strategyView()',
    map: 'cityMap()',
    mail: 'readMailbox()',
    reply: 'readLetter(g.mail[0])',
    funds: "panel('invest')",
    order: 'tradeView(2,true)',
    settings: 'controls()',
    config: 'settings()',
    model: 'deals()',
    self: "panel('self')",
    people: 'people()',
    living: "panel('asset')",
    notebook: 'notebook()',
  }
  let overflow = []
  for (let [width, height] of [
    [1280, 720],
    [1280, 800],
    [1366, 768],
    [1440, 900],
    [1600, 1200],
    [1920, 1080],
    [2560, 1080],
    [3840, 2160],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForFunction(
      () =>
        Math.abs(document.querySelector('#root').getBoundingClientRect().width - innerWidth) < 2,
    )
    for (const size of [false, true]) {
      await run('prefs.large=' + size + ';applyPrefs();paint()')
      for (let [n, func] of Object.entries(screens)) {
        let bad = await run(
          func +
            `;[...document.querySelectorAll('.sheet,.sheet article,.game .worldbar>.row:first-child,.hud,.game footer,.navItem,.sumInput,.marketRow,.tabs,.sheet .item')].filter(x=>x.offsetWidth>0&&((x.scrollWidth-x.clientWidth)>4||x.getBoundingClientRect().left< -3||x.getBoundingClientRect().right>innerWidth+3)).map(x=>[x.className,x.scrollWidth-x.clientWidth])`,
        )
        if (bad.length) overflow.push([width, height, size, n, bad])
        if (
          width === 1280 &&
          height === 720 &&
          !size &&
          ['family', 'strategy', 'projects', 'settings', 'lux', 'people', 'health'].includes(n)
        )
          await shot(n)
      }
    }
    console.log('checked', width, height)
  }
  console.log('Overflow', overflow.length, JSON.stringify(overflow.slice(0, 10)))
  assert.equal(overflow.length, 0)
}, true)
