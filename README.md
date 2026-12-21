# 人生重映：1990 · 命运的变量

版本 0.1.0。第一代主角于 1990 年出生在中国大陆。你可以在儿时的老屋里翻相册，选择专业、进厂或开店，也可以在退休后把人生交给已成年的孩子。

## 打开游戏

用电脑浏览器[在线游玩](https://reel-1990.vercel.app/)。线上和离线文件各自保存进度，切换前请先导出备份。

如需离线版，使用 Node.js 26 和 npm，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
```

首次安装需要联网或已缓存的 npm 依赖。仓库已包含构建所需的 WebP 图片，无需安装 Blender 或使用图像生成服务。

打开 `outputs/人生重映1990-v0.1.0.html`。推荐桌面版 Chrome，窗口至少 1280 × 720。PixiJS、插图、图标、片名字体、故事、角色动画和声音都在文件内。游玩不需要网络、账号或本地服务器。声音默认关闭，右上角可打开。无 WebGL 时会尝试 Canvas 2D。

新玩家可在「开始人生 → 更改规则」选择寿命风险、随机方式和管理策略。选「岁月静好」可大幅降低早逝概率。「真实人生」采用标准风险，「命运无常」会提高风险。三档均可能遭遇意外和提前离世。

选择「命运人生」，相同种子、时间与条件下的同一决定可以复现结果。「自由人生」会重新抽取选择成败和数值波动。世界设置另有「经典年代」和「平行人生」。前者的早期行情参考时代背景，后者在不同人生里改变经济环境。2027 年起为虚构推演。

## 保存与恢复

每次有效操作后，游戏把当前档位、岔路、片库和上次使用的档位一起写入浏览器的 IndexedDB。请等「已保存」再关闭页面。若显示「未保存」，仍可继续游玩。可按「重试」保存最新进度，或立即「导出全部」保留含未保存内容的整份 JSON。若本地资料读取失败，请先重试读取，避免导出不完整的档案。

1. 移动或改名 HTML、更换浏览器或设备、清理缓存前，在「我的存档」中选择「导出全部」，保存 JSON 原件。无痕模式或存储空间不足可能影响自动保存。
2. 在新位置打开游戏，选择「我的存档 → 导入备份」。确认前请核对三卷主角，原有进度需要保留时先单独导出。仅导入可信来源的备份。
3. 确认后，档位、岔路、片库和上次使用的档位会一起替换。回到标题选择「继续放映」。取消、校验失败或写入中止时，原档不变。

0.1.0 沿用之前 4.0 离线版的 `reel-1990-v4` 整份备份格式。2.1 或 3.0 的存档仍由对应版本读取。请分别保留旧 HTML 和原有备份。新版不会清理旧版资料。

## 操作与选择

| 操作 | 作用 |
| --- | --- |
| 数字键 1 至 9 | 按编号选择剧情、回复来信或操作小游戏 |
| 空格、N、A | 到下一年、到下一件事、开关自动快进。空格也能翻过成长回顾或拍画片 |
| M、L | 逛城市、看近况与来信 |
| P、R、S | 打开计划、关系、存档 |
| F、Esc | 沉浸模式、关闭面板或暂停 |
| 鼠标 | 点地面走动，点人物查看小传，点物件互动。滚轮缩放，放大后拖动平移 |

每月执行 100 份生活计划。主动活动另用精力，每年恢复。书桌等活动可连续练习。七项小游戏包括拍画片、相册找对子、黑板挑战、机房接线、蒸笼拼单、柜台找零和末班车换乘。「我的 → 人生安排」可以配置日常管理和回顾停留时间。

- **来信**　普通近况提供消息，可自动归档。对需要回应的婚礼、周转、合伙、感情等邀约按 L 选择「回复」。你可以赴宴、随礼、打电话或改约。赴宴时结识的人、借款归还、承诺和失约都可能在后来产生影响。留意到期月份和星标联系人。
- **风险**　带风险的选项可能失败、倒贴或留下负债。人物能力、关系、健康和压力都会影响把握。一般属性和预估收支双向浮动，明码标价的物品、合同、交易本金、随礼和明确账单按标价结算。部分故事可暂缓三个月，先筹钱或请教朋友。结算后展开原因可查看依据。
- **工作**　14 条职业线分别设置技能、学历或考核要求。需要换行时先在「计划」切换专长，「事业」里取消只看可入职即可查门槛。12 个第二身份共用四阶段成长规则，掌握后会触发各自的委托。专业、主业、第二身份和店铺可以并存。
- **理财**　成年后进「资产 → 投资组合」，可以按整元输入金额，或点千元至百万元快捷键以及 10%、25%、50%、全部。持仓按月估值，按平均成本核算卖出损益。10 类资产有不同的年代、技能及退出限制。定投先留备用金，余额不足按比例缩减。再平衡只调整可交易的定投品种。
- **大额用途**　「资产 → 品质生活」可置办山景别墅、录音室、康养公寓，或出资改造旧厂、设奖学金。部分置办项有维护费。在「旗下资产」可开分店、合资、收购或转让公司，扩张也会有亏损风险。自营首店的开办费直接计入开支，其他企业按权益估值。
- **健康**　「我的 → 健康档案」可查看疗程、后遗症、体检与保险。疾病和事故会影响工作、生活费或长期健康，资金不足时医疗支出可形成债务。
- **传承**　「关系 → 家庭与传承」可以抚育、收养和引导子女，也能指定接班人和公益份额。退休后可安排净资产的四分之一交棒。离世时先处理债务和伴侣共同份额，再分配遗产。成年子女从当时的年龄和月份继续，另选空卷可保留上一代。指定接班人可在可分配份额内接手完整企业权益，其余资产折入金额。部分非家族联系人会重新生成。
- **重映**　片尾可以回看精选片段、从岔路继续、换一位熟人的视角，或带着记忆碎片重新出生。片库保留最近 32 卷，并记录已经遇到的故事、身份与结局印记。特殊开局随阅历开放。

## 剧情和模拟边界

内容由本地手写事件、条件分支、人物状态与随机抽取组合。年龄里程碑和部分回应会跨局重现。人物按照规则发展，普通联系人共享行为和对话模板。部分城市复用场景。医疗、寿命、金融、婚姻、子女和继承均按简化的游戏规则推演。

## 开发与测试

[4.0 架构](docs/architecture.md) 记录模块职责和操作流程。[评审问题](CODING_STANDARDS.md) 涵盖过期操作、报价、内容扩展和进度恢复。[领域术语表](GLOSSARY.md) 解释一生、档位、岔路和人生片库等概念。

用 `npm run dev` 启动支持热更新的 Vite 开发服务器。正式构建会在 `outputs/` 写入单个 HTML，不清理旧文件。3.0 的原始代码保留在提交 `89649cf`，在独立工作树中运行 `npm ci` 和 `npm run build` 即可重建旧版。两个版本的本地进度互相隔离，请保留各自的整份备份。

```sh
npm run check
npm run build
npm run browser
npm run long
```

`npm run check` 依次运行严格类型检查、ESLint、Prettier 和 `npm test`。Vitest 从 `createApplication()` 操作入口验证选择、跨月结算、职业、资产、家庭、故障恢复和 216 局短测。短测从四段人生的待选剧情导出整份备份，恢复后额外查询界面数据，逐步对照连续游玩的操作结果和片尾备份。核心行和分支覆盖率各须达到 80%。`coverage/` 包含 HTML 和 JSON 报告，检查脚本逐个核对核心文件，包括测试中未加载的模块。单独核对剧情、职业和物品配置可运行 `npm run content`。

`npm run browser` 使用 Playwright Core，默认查找 macOS 上的 Google Chrome。其他位置请设置环境变量 `CHROME_PATH`。脚本在独立的断网浏览器中直接打开本次生成的单文件，分别验证 WebGL 和 Canvas 2D、七项小游戏、键盘焦点、写入失败、重载和备份。桌面回归覆盖八种分辨率和两档字号。后期交易、传承和桌面排版使用游戏内的导入窗口载入准备好的 4.0 进度。截图、下载文件和日志保存在 `qa/`。

本地用 `npm run browser` 依次执行下列各组，也可在构建后单独执行其中一组。

| 命令 | 范围 |
| --- | --- |
| `npm run browser:basic` | WebGL 和 Canvas 2D 开局、剧情、城市、备份续玩，设置、键盘、输入法与焦点 |
| `npm run browser:saves` | IndexedDB 读写故障、重试、跨档恢复、生活计划和月结 |
| `npm run browser:play` | 场景互动、七项小游戏、职业与交易、家庭传承 |
| `npm run browser:desktop` | 八种分辨率、两档字号、面板溢出和查看前后备份对照 |

每个 PR 执行快速检查，只构建一次。四组离线回归在 CI 并行运行，各自核对 `offline-game` 的 SHA-256。某组失败时其余组继续执行，日志、截图及备份按组保存在 `offline-evidence-*`。主分支、版本标签和手动工作流还执行一万局模拟。最后由 `verify` 汇总结果。

开发中可用 `npm run verify -- check` 或 `npm run verify -- browser:basic` 保存独立的[验证记录](docs/agents/verification.md)。发布前本地清除 `COUNT` 覆盖值，运行 `npm run review` 完整执行检查、构建、浏览器回归和一万局模拟。参见 [4.0 验收记录与回退办法](docs/release-v4.md)。

### 发布到 Vercel

在包含[发布工作流](.github/workflows/offline.yml)的分支上，用 `npm version <新版本号> --no-git-tag-version` 更新包版本并提交。推送分支后，在同一提交上创建并推送标签。

```sh
tag="v$(node -p "require('./package.json').version")"
git tag -a "$tag" -m "发布 $tag"
git push origin "$tag"
```

只有推送与包版本一致的 `v*` 标签会发布。GitHub Actions 等四组浏览器回归和一万局模拟全部通过，再将 `vercel-production` 分支快进到标签提交。新版本须包含上一次发布的提交。PR、普通分支推送和手动验证不会更新生产分支。

Vercel 项目 `reel-1990` 监听本仓库的 `vercel-production` 分支。分支更新会自动触发构建，只有重试同一提交时才使用 GitHub Actions 密钥 `VERCEL_DEPLOY_HOOK` 中的生产分支 Deploy Hook。Vercel 按 [vercel.json](vercel.json) 构建，只有本次 HTML 进入 `dist/index.html`。工作流会下载正式首页，核对它与 `offline-game` 的 SHA-256。部署失败时可在 Actions 中重跑失败的任务。

### Codex 项目技能

在 Codex 中打开本仓库即可使用 `.agents/skills/`，无需全局安装。用 `$grill-with-docs` 澄清需求，或用 `$tdd`、`$code-review` 辅助实现与评审。[AGENTS.md](AGENTS.md) 已配置本项目的工单、分诊和领域文档约定。

用 [`$verify-reel-1990`](.agents/skills/verify-reel-1990/SKILL.md) 实测单文件游戏，或先执行 `npm run build`，再从仓库根目录运行 `.agents/skills/verify-reel-1990/scripts/verify.cjs saves`。它在独立的离线 Chrome 中验证开局、导出与恢复，证据留在 `qa/verify-reel-1990/`。`$maintain-verification-skill` 用于审查或更新功能地图，`$create-verification-skill` 用于新增验证流程。上游版本、许可证及更新方法见 [技能来源](.agents/UPSTREAM.md)。

### 文件索引

| 文件 | 内容 |
| --- | --- |
| vite.config.mjs、assets.mjs | 单文件构建、资源和许可证内嵌 |
| src/core/application.ts、session.ts | 统一操作入口、每局独立的模拟规则 |
| src/core/saves.ts、backup.ts、src/indexedDB.ts | 三档与片库、备份校验、事务存储 |
| src/content、src/core/content.ts、catalog.ts | 剧情、职业、物品和店铺配置及关联检查 |
| src/core/engine.ts、life.ts、months.ts、growth.ts | 选择、月结算、数值波动与成长回顾 |
| src/core/childhood.ts、story.ts、almanac.ts、crossroads.ts | 童年、年代主线、跨年事件和人生转折 |
| src/core/ties.ts、family.ts、destiny.ts | 来信与关系、子女接班、健康、第二身份与片尾 |
| src/core/capital.ts、accounts.ts、trade.ts、business.ts | 市场、定投、交易与企业 |
| src/components、src/screens.ts、src/main.ts | Vue 界面、放映偏好和启动流程 |
| src/stage.ts、render.ts、district.ts、play.ts、score.ts | 2.5D 舞台、城市地图、场景互动、小游戏与音乐 |
| art、materials、rig | 布景、角色图集、物品、生成与切片脚本 |
| tests | Vitest 规则回归、断网浏览器验证与串行模拟 |

布景使用内置 image_gen 生成。新增医院、创作室、别墅、车间、礼堂、实验室、公园、银行、海岸在 `art/venues.png`，提示词见 `art/prompts.txt`。可运行 `npm run venues` 重新切分九格布景。角色和道具的 Blender 源文件在 `rig` 内。若重绘，先创建 `frames`，从项目根目录使用 Blender 分别执行 `rig/cast.py`（在 `--` 后传入 0 到 24 的全部编号）、`rig/props.py`、`rig/small.py`、`rig/goods.py`，再运行 `npm run atlas`。PixiJS、Lucide 和 Ma Shan Zheng 的许可见 `LICENSES.txt` 和 HTML 尾部。

## 设计参考

《中国式家长》把家庭教育和亲友相处放进日常决策，代际成长带来重玩动机。见 [游戏介绍](https://store.steampowered.com/app/736190/Chinese_Parents/?l=schinese)、[CiGA 开发者访谈](https://www.ciga.me/blog/3) 与 [界面新闻的二周目研究](https://www.jiemian.com/article/2703138_qq.html)。

《人生无限公司》的职业条件和家族副本提示了能力、财富与阶段任务之间的配合。见 [九游的职业资料](https://www.9game.cn/news/12126750.html)、[第一关记录](https://shouyou.3dmgame.com/gl/646079.html) 和 [第二关记录](https://shouyou.3dmgame.com/gl/646078.html)。该部分来自公开攻略的产品分析。

游戏采用原创人物、故事和玩法组合。2008 年升学情节的背景参考了 [教育部当年的新生资助说明](https://www.moe.gov.cn/jyb_xwfb/xw_fbh/moe_2069/moe_2070/moe_2370/moe_2373/tnull_37619.html)。
