# 炜晨 · 行动实验室

围绕杨炜晨的电气本科、无人机教育与装调、技术销售方向和长期创业准备，开发40个有独立工作流的实践应用。共享导航、备份和界面组件，各项目保留自己的业务逻辑、使用边界与测试。

**1.0.0：40项软件工作流已实现。** 274项领域与数据测试、8组浏览器业务流程、40页电脑/手机检查及备份恢复已通过。它们是可继续扩展的个人实践工具；真实企业采用、能力提升与商业收益仍需要实际使用验证。

[在线入口](https://yangwei251003.github.io/weichen-career-lab/) · [40个应用逐项入口](docs/40个应用索引.md) · [原始项目范围](docs/项目范围.md) · [验收记录](docs/实施进度.md)

![40个应用首页](docs/screenshots/home.png)

## 独立模块与案例

各目录保留自己的源码、使用说明及许可。请在所选子目录中安装依赖、运行或测试，避免混用环境和本地数据。

- [career-workbench](apps/career-workbench/) · [打开只读手册](https://yangwei251003.github.io/weichen-career-lab/blueprints/)　职业发展工作台：本地成果证据、事实核验、决策复盘与40张项目蓝图，附静态阅读体验。

### 蓝图与可运行应用

[40 项对照表](blueprints.md)按原编号从规划资料进入应用。本机事实核验、决策复盘和备份仍由职业工作台运行。


## 从这几个开始

- [13 课程与宣传事实中心](https://yangwei251003.github.io/weichen-career-lab/#/project/13)：处理96/112学时模拟冲突，练习核查、留痕和底稿导出。
- [07 客户需求访谈教练](https://yangwei251003.github.io/weichen-career-lab/#/project/07)与[21 英语技术演示陪练](https://yangwei251003.github.io/weichen-career-lab/#/project/21)：围绕你的技术销售方向练习。
- [19 能策行业验证](https://yangwei251003.github.io/weichen-career-lab/#/project/19)：导入本人原项目V3/CNY证据，复核计算与工作流价值。
- [36 无人机与电学互动教学](https://yangwei251003.github.io/weichen-career-lab/#/project/36)：体验可操作的安全教学模拟。

## 使用

选择项目，体验清楚标注的示例，输入真实资料并完成一次工作。每页顶部可以导出JSON备份、预览恢复和打印。模块内另有相应报告、CSV或训练输出。

应用不需要账号，不调用外部模型，不上传你的输入。**你的记录存在当前浏览器，GitHub只保存应用源码**；换电脑、换浏览器或清理浏览器前请备份。总备份可在「备份与迁移」里拆成单项目，再进入对应项目恢复。录音和其他另行下载的文件需要单独保存。

## 本地运行与验证

需要Node.js 22或更高版本，运行时无第三方依赖，也无需npm install。

```text
npm start
npm test
npm run build
```

本地地址为 `http://127.0.0.1:8040`，可通过环境变量PORT改变。静态成果位于dist，可由任何常规静态服务器提供。ES模块不能通过双击file://完整运行。

自动测试使用Node内置测试器。浏览器验收使用Python Playwright，在独立临时浏览器上下文内执行，不读取用户资料。完整回归入口：

```text
python -m pip install -r requirements-qa.txt
python -m playwright install chromium
python qa/run_all.py
```

可用 `python qa/run_all.py --url URL` 检查部署版。需具备安装测试依赖的网络条件；日常应用不依赖这些测试包。

## 目录与数据

- `src/groups/g1`—`g8`：8组、40个专用应用。
- `src/core.js`：表单、导出、校验、版本与存储；`src/main.js`：导航和备份界面。
- `src/catalog.js`：公开且去私人路径的原始项目规格。
- `tests`：领域规则与错误路径的自动测试。
- `docs`：使用、参考来源、验收与已知限制。
- `.github/workflows/pages.yml`：通过自动测试后构建并发布GitHub Pages。

仓库保存源码、原创SVG、规格、测试及必要的真实截图。构建目录由CI生成；浏览器私有资料、个人凭据、公司文件不入库。不要求也不读取任何私人API密钥。

## 参考与边界

每组参考官方产品、开放标准或开源工作流，见 `docs/research-g*.md`。参考的是任务与信息组织方法，代码和图形独立编写，不搬用未经许可的商用界面或素材。原创部分MIT许可。

示例客户、金额、设备、机构和情景会明确标记；用户已授权的个人简历事实单独注明依据边界。软件可运行不代表实际业务采用、上岸概率、真实收益、工程安全认证或财务法律意见。条件不足的项目提供完整可用的软件工作流，由真实使用继续验证价值。

## 更多实拍与版本

![课程事实冲突工作流](docs/screenshots/facts.png)

![电学与无人机模拟起始页](docs/screenshots/learning.png)

[更新记录](docs/CHANGELOG.md) · [验收详情](docs/实施进度.md) · [研究方法](docs/研究与设计方法.md)

## 从一次真实问题开始

| 想完成的事 | 在线入口 | 得到什么 |
|---|---|---|
| 复测时先隐藏旧答案 | [04 能力练习与验收台](https://yangwei251003.github.io/weichen-career-lab/#/project/04) | 同卡两次回答与遗忘点 |
| 独立记录判断再回看 | [05 人生选择情景账本](https://yangwei251003.github.io/weichen-career-lab/#/project/05) | 盲写记录与后续结论 |
| 上台前找出无依据的句子 | [09 方案演示与材料检查器](https://yangwei251003.github.io/weichen-career-lab/#/project/09) | 按演讲顺序整理的可打印单页 |
| 筛出有许可的今日跟进 | [10 客户跟进与项目机会台](https://yangwei251003.github.io/weichen-career-lab/#/project/10) | 仅作提醒，撤回许可后立即移出 |
| 分清制作与待接收任务 | [15 团队任务与交接助手](https://yangwei251003.github.io/weichen-career-lab/#/project/15) | 受阻任务与下一位负责人 |
| 把不利反馈转成试验 | [19 能策 Pilot 行业验证版](https://yangwei251003.github.io/weichen-career-lab/#/project/19) | 试验前后对照，模拟与实证分离 |
| 安排下一次调研 | [24 海外区域机会研究台](https://yangwei251003.github.io/weichen-career-lab/#/project/24) | 先考虑结论影响，再比耗时 |
| 只分享本人承诺 | [26 合作关系与贡献记录簿](https://yangwei251003.github.io/weichen-career-lab/#/project/26) | 对方资料须单独选择 |
| 比较可暂停费用 | [28 个人现金与创业承受力计算器](https://yangwei251003.github.io/weichen-career-lab/#/project/28) | 期末余额和首次不足时间，原表不变 |
| 先验证关键假设 | [32 创业机会证据评估台](https://yangwei251003.github.io/weichen-career-lab/#/project/32) | 按影响与成本排列的证伪行动 |
| 预演删站 | [38 云游地图的场景延伸版](https://yangwei251003.github.io/weichen-career-lab/#/project/38) | 到达时间差与受影响站点 CSV |
| 识别高成本未验证的需求 | [40 小型硬件需求验证台](https://yangwei251003.github.io/weichen-career-lab/#/project/40) | 逐项物料和关联试验 |

旧记录可继续打开。未明确记录的联系许可不会推断为同意。页面内的分享、备份和打印范围不同，个人备份包含完整项目数据。现金试算、路线调整只供本次预演。实际道路、合同、联系授权与工程条件仍需独立确认。

专项回归可在配好项目测试依赖后执行 `node --test tests/priority.test.mjs` 和 `python qa/priority_browser.py`。浏览器脚本只在独立的临时会话中使用合成样例。

## 进阶练习与手册

打开项目标题下的进阶练习，按当前保存版本试算。试算不覆盖记录，变更原项目后请重新展开。蓝图提供逐项体验链接，七视图本地工作台可在事实中心导出已核对条目。
