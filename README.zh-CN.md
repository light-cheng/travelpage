# TravelPage

[English](./README.md) | [简体中文](./README.zh-CN.md)

`travelpage` 是一个独立的 Agent 技能包，用于将已确认的旅行资料（每日行程、航班、住宿预订、PDF 票据与出发清单）生成并维护为受访问码保护的移动端旅行手册网页，默认通过 GitHub 与 Cloudflare Pages + D1 部署与多人同步。

## 安装

### 通用安装（`npx skills`）

```bash
npx skills add light-cheng/travelpage --skill travelpage
```

### Claude Code（`/plugin`）

```text
/plugin marketplace add light-cheng/travelpage
/plugin install travelpage@travelpage
```

## 核心能力

- **纸本旅行手册交互**：按章节组织行程、预订（航班与住宿）、to-do、原始材料、自驾与同行账本，支持单日页面即时切换与旅行期间“今晚住宿置顶”的随身页（Pocket Page）。
- **中英双语原地切换**：不重置表单草稿、不污染云端共享状态，对缺失译文的条目显式保留原文与提示标记。
- **真实地理轮廓与区域地图导航**：支持基于 `WGS84` 坐标与开源 GeoJSON 边界渲染真实地理轮廓图或手绘鱼眼示意图，并按目的地自动匹配地图服务（中国大陆 -> 高德地图、韩国 -> Kakao Map、俄罗斯 -> Yandex Maps、其他地区 -> Google Maps，全区提供 Apple Maps 备选）。
- **受保护的 PDF 票据预览**：构建期通过 `pdftoppm` 生成同名首页 PNG 预览并置于同一鉴权路由下，解决移动端 Chromium / WebKit 弹窗拦截 PDF `iframe` 的问题，同时保留原始 PDF 下载链接。
- **Cloudflare Pages + D1 小组同步**：通过 `functions/_middleware.js` 保护整站页面、JSON、票据与 API，基于乐观锁版本号（`expectedRevision`）、持久化幂等回执（`mutationId`）与本地未确认请求恢复日志，同步 `todos`、`tickets` 与多币种整数分账本（`ledger`），并支持带旅程校验的备份导出与恢复。

## 环境前置条件

- **Node.js 22.13+** 与 `npm`（测试套件使用内置 `node:sqlite` 验证 D1 状态契约）
- **Poppler（`pdftoppm`）**：当行程包含 PDF 票据附件时用于渲染预览图（macOS 可执行 `brew install poppler`，Debian/Ubuntu 可执行 `apt-get install poppler-utils`）
- **GitHub CLI（`gh`）** 与 **Wrangler**：用于已授权的代码仓库与 Cloudflare Pages + D1 部署

## 目录结构

- `skills/travelpage/SKILL.md`：资料提取、项目生成、增量更新、Cloudflare 部署与上线验收的完整技能指令。
- `skills/travelpage/references/`：数据契约、双语展示与地图导航、手册视觉规范、D1 共享同步契约、增量更新与部署参考。
- `skills/travelpage/scripts/`：`create.mjs`（新旅程脚手架生成）与 `update.mjs`（带校验与原子备份的 `trip-data.json` 更新工具）。
- `skills/travelpage/assets/template/`：自包含前端手册运行时、Cloudflare Pages Functions（`functions/`、`server/`）、D1 迁移脚本（`migrations/0001_state.sql`）、地图与站点构建脚本及自动化测试。

## 本地开发与测试

```bash
npm --prefix skills/travelpage/assets/template ci
npm test
```

## 致谢与许可证

- 本仓库新增的技能契约、Cloudflare Pages + D1 同步服务端、校验/构建/更新工具与旅行手册模块采用 [MIT License](./LICENSE) 发布。
- 复用的基础展示、地图模板与分账核心源自 [`do-tongxue/Travel-Plan-Page`](https://github.com/do-tongxue/Travel-Plan-Page)（MIT 许可证）；完整改造说明与上游版权声明保留于 [`skills/travelpage/ATTRIBUTION.md`](./skills/travelpage/ATTRIBUTION.md) 与 [`skills/travelpage/assets/template/LICENSE`](./skills/travelpage/assets/template/LICENSE)。
