# 人生重映：1990　｜　2.1.0

在中国大陆的一个家庭出生。你能抓住的第一个东西，或许是爸爸的手指，也可能是窗边的一束光。

## 2.1 游玩提示

- 空格在主舞台推进到下一年，在「拍画片」里立即拍下，在「成长回顾」里翻页。按住不会重复执行。数字键 1 至 4 选剧情，小游戏里的数字键对应画面上的格子。
- N 直接前往下一件事。A 切换自动快进，也可以在「放映设置」和「快进」菜单开关。默认手动。自动时做完选择有 3 秒可打断，回顾保留 5 秒再翻页。点场景、打开窗口、展开回顾或切到后台可以暂停倒计时。遇到选择、来信、求职等待办、生活费不足提醒和片尾，仍然由你决定。
- 从出生开始的新胶卷每岁抽取一个片段，0 到 5 岁有 24 组情境。相邻两局逐岁避开相同的一组。回到存档会续接原来的故事。
- 家里 3 岁起有「相册找对子」。校园 6 岁起有黑板记忆游戏，10 岁起能在校园挑战「机房接线」，在小馆给包子铺「蒸笼拼单」或找零。20 岁起在市区挑战「末班车换乘」。一局花 20 精力，中途退出不收费。
- 书桌等场景活动可先选次数，再点活动。预计总收益会考虑天赋、物品和属性上限。现金或精力不足时不能执行整组。一次性的人生决定和需要手动操作的游戏不批量执行。
- 每次时间推进都显示实际经过的月份、执行的计划、主要增减、阶段解锁和主动选择。3 岁前生活计划还未生效。打开「手记」可重读最近一次回顾。
- 专业在升学时确定，计划中的练习可以随时换。职业页默认只看可入职，取消勾选可查未达门槛。商贸、制造和烹饪留有零基础入口。临床医学要完成五年制培养。教育及财会岗位分别要求本科及专科起，相关专业需 32 点，跨专业需 60 点，并有独立考核。公共服务也有招录考核。各项阈值均为游戏规则。
- 沿用旧版存档位置与 JSON 格式。旧档没有记录的普通本科、专科专业不会根据当前专长补写，重新应聘教育、财会时按跨专业要求处理。在职者保留岗位和工资。浏览器和桌面端各自保存，跨版本移动文件前请导出备份。

## 玩一局

直接在电脑浏览器中打开 `人生重映1990.html`。成品已内嵌运行时、插图、片名字体、图标、事件和音频逻辑，无需安装、联网、开本地服务器或填写密钥。建议使用桌面版 Chrome，音乐默认关闭。电脑端 1280 × 720 或以上体验较好。

1. 选一张家庭底片，填名字，选天赋、心愿和世界。经典年代共用按时代设置的行情，平行人生还会改变行业和资产走势。两者的经济数字均为玩法模拟。2027 年起为虚构推演。
2. 从右侧选择回应，点场景图标参加活动，点人物打开小传。点地面走动并收起故事，点右侧信封可重读。滚轮放大后可拖动查看细节。左下角的相机可切换光照、隐藏标记和重置镜头。
3. 「计划」的 100 份时间每月执行。拖动滑块或点加减即可自动补足 100 份，确认后点保存计划。「我的 → 专业技能」可换主修方向。探索使用另一份精力，每年恢复。可在老家拍画片、在教室挑战记忆、在小馆试着找零。
4. 可按月、按季、按年推进或跳到下一件事。未处理的决定会暂停时间。18 岁起选择升学或谋生，毕业记得去「事业」求职。薪水、开支、商号盈亏每月结算，不足自动记债。投资按年结算。一次可经营一家生意，主业和副业可以并行。经营者可选择自行管理、战略经营、委托管理、仅持股四种方式。
5. 在「关系」里听听朋友的打算，积累共同回忆。恋爱、婚姻、陪伴孩子均可选。孩子按自己的时间成长，游戏主角始终是这一代。
6. 80 岁在放映厅回顾片段。可从已保存的岔路重映，或在片库选一位旧相识重新出发。新人生可携带旧照片、账本或车票，影响联系、行情预感、见闻和专属回忆。旧人生的钱和公司不会转移。片库保留最近 32 卷，另保留最近完成人生的岔路。各档位也保留各自的岔路。
7. 快捷键包括 1–4 选择、空格推进、P 计划、R 关系、S 存档、F 沉浸模式、Esc 关闭面板或暂停。点日期能直接进入手记。

### 保留故事

进度默认自动写入当前浏览器的本地存储。通过「存档」可另存到两卷空档。移动或改名 HTML、更换浏览器、清理缓存前，先「导出全部」保存 JSON。导入整份备份会替换三卷存档和片库。无痕窗口和禁用存储的浏览器可能无法持久保存，建议使用普通窗口并定期导出。

### 当前版本的边界

这是以单机重复游玩为目标的原创游戏。故事由手写年代事件、条件分支、人物状态和种子随机组合，主线里程碑会重现。场景采用固定视角的 2.5D 微缩布景和动态角色。角色依规则演化，核心人物有专属情节，普通人物共用活动和叙事模板。城市通过收入、生活成本和事件区分，部分街景与办公室会复用。片尾由多项印记共同描述人生。

## 修改源代码

源码包内安装依赖和构建需要 Node.js、npm，纯游玩无需这些步骤。开发时在解压后的项目目录执行以下命令。构建会生成或替换项目上一级目录中 `outputs/人生重映1990.html`。浏览器测试使用全新离线浏览器上下文，在项目目录写入测试用截图和临时备份，默认查找 macOS 上的 Chrome，其他平台请把 CHROME_PATH 设置为浏览器可执行文件路径。

```sh
npm ci
npm run build
npm test
npm run browser
npm run review
```

| 文件 | 作用 |
| --- | --- |
| src/data.js | 出生地、天赋、职业、技能等级、计划、经济和心愿数据 |
| src/engine.js | 出生、收支、市场与按月成长、人物生活 |
| src/childhood.js | 幼年分支和开局抽取 |
| src/challenges.js | 翻牌、旋转接线、换乘和拼单 |
| src/growth.js、src/reel.css | 成长结算、自动推进与窗口样式 |
| src/story.js | 事件选取、效果、条件支线、快进、结局 |
| src/render.js | PixiJS 舞台、角色绘制、空间变换、声音和降级绘制 |
| src/ui.js | 标题、选角、存档、导入与导出 |
| src/play.js | 场景热点、行动、小游戏、时间控制 |
| src/panels.js | 技能、经营、职业、计划和资产面板 |
| src/studio.js、src/studio.css | 全屏场景交互、职业卡、分龄账本、雷达图、计划和收支图表 |
| src/score.js | 原创四段旋律与和弦，游戏内实时合成 |
| materials | 25 套分龄角色图集和 24 件物品图像，生成源文件在 rig 目录 |
| src/end.js | 关系、放映厅、片库和重映 |
| art/*.webp | 12 张已打包使用的本地场景图。原始生成方式为内置 image_gen，完整提示词见 art/prompts.txt |
| rules-test.js、reel-test.js | 24 组开局与 14 条职业规则、按键、批量练习、结算、考核和场景小游戏 |
| migration-test.js | 用 PREVIOUS_HTML 指定 2.0 版的完整路径，再运行 node migration-test.js，验证已就业存档升级 |
| verify.js | 216 组固定种子的规则模拟，检查进度、选择可达、数值、人物及片尾 |
| acceptance.js、studio-test.js | 多分辨率检查、图形降级、手记、通讯录、模拟恢复失败与回放 |
| test.js、full.js、back.js | 离线浏览器验证与存档恢复验证 |

PixiJS、Lucide、Ma Shan Zheng 的许可文本在成品 HTML 尾部以及源码包内的 LICENSES.txt。

## 设计参考

《中国式家长》把家庭教育和亲友相处放进日常决策，代际成长带来重玩动机。见 [游戏介绍](https://store.steampowered.com/app/736190/Chinese_Parents/?l=schinese)、[CiGA 开发者访谈](https://www.ciga.me/blog/3) 与 [界面新闻的二周目研究](https://www.jiemian.com/article/2703138_qq.html)。

《人生无限公司》的职业条件和家族副本提示了能力、财富与阶段任务之间的配合。见 [九游的职业资料](https://www.9game.cn/news/12126750.html)、[第一关记录](https://shouyou.3dmgame.com/gl/646079.html) 和 [第二关记录](https://shouyou.3dmgame.com/gl/646078.html)。该部分来自公开攻略的产品分析。

游戏采用原创人物、故事和玩法组合。2008 年升学情节的背景参考了 [教育部当年的新生资助说明](https://www.moe.gov.cn/jyb_xwfb/xw_fbh/moe_2069/moe_2070/moe_2370/moe_2373/tnull_37619.html)。

## 界面参考与实现

这版把剧情做成可以收起的纸页。进入老屋时只露出会用到的交互点，点地面之后可以在整个画面里找物件。出生时可以先选想学的职业，等到成年，职业卡才会变成招聘单。每次打开人物、财务、计划和手记，都保留当前房间的景深和色调。

设计调研选取了有代表性的作品。字号、对比度和键鼠可操作性参考 [《纪元 1800》团队访谈](https://news.ubisoft.com/en-au/article/6xDLQxuay1FASfTGQyquJl/anno-1800-console-edition-accessibility-spotlight) 与 [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/provide-high-contrast-between-text-ui-and-background/)。信息按场景逐步展开的思路参考 [《维多利亚 3》界面开发日志](https://store.steampowered.com/news/posts/?enddate=1642093944&feed=steam_community_announcements)。亲友关系、生活物件和经营体验的联系参考 [《Spiritfarer》设计访谈](https://www.gamedeveloper.com/design/inside-the-thoughtful-design-of-thunder-lotus-i-spiritfarer-i-)。参考作品的角色、图标、界面图或代码均未打包进游戏。

## 重建模型与桌面端

单文件构建已带可用图集。只改规则或界面时不需要 Blender。若要重新生成模型，在项目根目录用 Blender 5.3.1 运行以下命令。渲染中间文件位于 frames。atlas.js 将角色按待机、眨眼、招手、阅读、休息、吃饭以及两组走路帧排列。

```sh
mkdir -p frames
blender --background --factory-startup --python rig/cast.py -- 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24
blender --background --factory-startup --python rig/props.py
blender --background --factory-startup --python rig/small.py
blender --background --factory-startup --python rig/goods.py
node atlas.js
npm run build
```

桌面打包使用 [Electron v45.7.0 官方发行包](https://github.com/electron/electron/releases/tag/v45.7.0)。下载所需的 win32-x64 或 darwin-arm64 官方 ZIP，用 desktop/SHASUMS256.txt 校验。分别将文件展开至 runtime/win32-x64 或 runtime/darwin-arm64，目录下应直接包含 electron.exe 或 Electron.app。运行 npm run desktop 会使用已有的对应运行时，在 dist 生成程序。Mac 目标还需 macOS 自带的 ditto、iconutil、plutil 和 codesign。此流程只做本地签名。

桌面应用从固定的 reel 协议加载内置游戏文件，使用 Reel1990 独立数据目录。运行 node desktop-test.js 会在 temp 下新建隔离的存档目录，检查两次冷启动之间的角色一致性。GUI 测试需要可用的图形会话。若项目包含旧版文件 before/人生重映1990.html，acceptance.js 也会实测旧版导出、新版导入。没有旧文件时该项跳过。

## 商店构图和录制

运行 npm run store 将从游戏的原始主视觉和片名字体生成 press/art。node record.js 通过真实游戏窗口录制交互片段，写入 temp/record。设置 FFMPEG 为带 libx264 和 AAC 的 ffmpeg 可执行文件位置，再用 node encode.js 剪辑到相同旋律节拍。片段包含不同年龄的选择，剪辑会略微调整每段时长。

## 验证记录

qa 目录保留本次执行的主要日志。studio.log 的 overflow 数组依次记录横向、纵向的可滚动像素。手记、职业列表和详细档案按需纵向滚动。课程、选择、数据和测试用人物由种子与选择生成，所以重新运行的具体数值可有差异。compat.log 的空数组表示受测控件都在当时视口边界内。


2.1 的日志中，simulation.log 记录抽样人生里实际走过的职业数，rules.log 单独逐条验证全部 14 个行业。upgrade.log 记录键鼠实测，migration.log 记录旧版已就业存档迁移。Windows 端只完成 x64 架构、资源和游戏文件一致性检查，尚未在 Windows 真机启动。
