# 人生重映 4.0 架构

一份离线 HTML 包含游戏、配置和美术资源。浏览器和无界面测试共用同一个操作入口与模拟实现。参见[领域术语表](../GLOSSARY.md)、[开发与测试](../README.md#开发与测试)、[3.0 行为基线](baseline-v3.md)和 [4.0 验收记录](release-v4.md)。

## 设计决策

- [分阶段分离人生模拟、游戏内容与界面](adr/0001-separate-simulation-and-content-in-stages.md)
- [允许变更发布前的存档格式](adr/0002-pre-release-save-compatibility.md)
- [浏览器版以单个离线 HTML 交付](adr/0003-offline-browser-release.md)
- [由独立的模拟引擎管理玩法状态](adr/0004-simulation-owns-gameplay.md)
- [Vue 负责界面，PixiJS 保留独立舞台](adr/0005-vue-ui-and-pixi-stage.md)
- [用 IndexedDB 事务一起保存档位和人生片库](adr/0006-atomic-progress-saves.md)

## 从启动到结算

[浏览器入口](../src/main.ts)调用 `createApplication()`，传入时钟、自由人生的随机来源、IndexedDB 存储和状态回调。读取进度完成后启动界面和舞台。无界面测试可以固定时间与随机抽取，省略存储或提供故障存储。

| 模块 | 入口与职责 |
| --- | --- |
| 界面 | [screens.ts](../src/screens.ts) 连接应用和界面。[Vue 组件](../src/components/)处理展示、输入与草稿，[Pinia](../src/components/mount.ts) 共享偏好和保存提示。 |
| 舞台 | [stage.ts](../src/stage.ts) 与 [render.ts](../src/render.ts) 负责场景和交互，支持 PixiJS 与 Canvas 2D。动画和重绘不消耗模拟的随机序列。 |
| 应用 | [application.ts](../src/core/application.ts) 的 `dispatch` 校验操作、协调结算和保存。默认返回只读进度，批量模拟可选[摘要](../src/core/summary.ts)。界面可通过[只读查询](../src/core/view.ts)及 `scene()`、`accounts()`、`career()`、`family()` 取数。 |
| 模拟 | [session.ts](../src/core/session.ts) 为每个应用组装独立的规则与状态。剧情、月结、成长、职业、财务、家庭和片尾规则位于 [src/core](../src/core/)。 |
| 内容 | [src/content](../src/content/) 按稳定编号提供配置。[content.ts](../src/core/content.ts) 和 [catalog.ts](../src/core/catalog.ts) 用 Zod 校验剧情和目录引用。职业、物品、店铺的编号各自从 0 连续分配。 |
| 进度 | [saves.ts](../src/core/saves.ts) 协调三档、岔路和片库，[backup.ts](../src/core/backup.ts) 校验整份备份。[indexedDB.ts](../src/indexedDB.ts) 在同一事务内检查修订号并提交相关记录，拒绝其他页面已更新的旧版本写入。 |

以「生活计划」为例，玩家可以反复调整六项时间分配。界面展示草稿，只在保存时提交变更。取消、重绘和重开面板都不会触发额外结算。

## 一次操作怎样完成

```mermaid
sequenceDiagram
    actor Player as 玩家
    participant UI as Vue 界面
    participant App as 应用层
    participant Engine as 模拟引擎
    participant Store as IndexedDB
    Player->>UI: 确认剧情选择
    UI->>App: 提交选择
    App->>Engine: 校验并结算
    alt 选择已失效或条件不足
        Engine-->>App: 原因，进度不变
        App-->>UI: 显示原因
    else 选择生效
        Engine-->>App: 新进度与结算结果
        App-->>UI: 显示结果和保存状态
        App->>Store: 一次事务提交相关记录
        alt 事务完成
            Store-->>App: 提交成功
            App-->>UI: 更新保存状态
        else 写入失败
            Store-->>App: 事务中止
            App-->>UI: 保留最新进度，提示重试或导出
        end
    end
```

重试仅保存最新进度，不重复执行剧情选择、扣款或发放阅历。玩家连续操作时，较早一次保存成功不能清除后续操作的未保存提示。导出包含内存中的最新进度。读取异常时先重试读取，避免用空档覆盖原记录。导入先预览，确认后才在一次事务中替换整份进度。

## 验证边界

- `npm run check` 运行严格类型检查、ESLint、格式检查和 Vitest。核心与配置不直接访问 DOM、浏览器存储、界面框架或平台随机来源。只有应用入口可以为时钟和随机抽取提供默认实现。核心行与分支覆盖率分别至少 80%，未加载的核心文件也计入分母。
- [216 局短测](../tests/sweep.test.ts)在四段人生中通过整份备份恢复待选剧情，逐步比较两路操作和片尾进度。[评审问题](../CODING_STANDARDS.md)覆盖报价、失效操作、配置扩充、界面重访及跨月玩法。
- [Vite 构建](../vite.config.mjs)内嵌资源、字体及许可，[交付检查](../tests/delivery.mts)检查测试入口、外部脚本和 PixiJS 声明。浏览器回归直接在断网的 Chrome 中加载该文件。
- 拉取请求执行快速检查和四组离线回归。主分支、版本标签与手动运行再做一万局模拟。详见[工作流](../.github/workflows/offline.yml)与[本地验证说明](agents/verification.md)。

## 如何判断玩法是否改变

同版本回放时，初始条件包括主角、片库、规则和随机来源。固定这些条件和操作序列后，比较模拟结果。自由人生在正常游玩时仍会重新抽取，回归测试可控制抽取序列。场景动画、界面刷新次数和存档时间戳不参与这一比较。

跨版本验收保留关键玩法与结算结果。对照[基线](baseline-v3.md)逐项核对金额、传承月份、档位、备份往返和坏档保护。随机剧情顺序允许变化，使用相同模拟策略连续运行一万局，对照寿命、资产分布和剧情覆盖，调查异常差异。不能用总体平均值掩盖单笔结算错误。
