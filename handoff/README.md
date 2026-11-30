# 咣当 AI影像｜前后端开发交接入口

11 月 30 日展示版的产品结构、运行和验证方式见[项目首页](../README.md)。公开原型通过 GitHub Pages 的 `main:/docs` 发布。新案例沿用原 ID，返回产品时定位相应场景卡；体验输入包含入职年份、按前项匹配的选项和参与者自填文案。需求草稿、照片和收藏的保存方式延续 11 月 5 日版。

## 11 月 5 日交接存档


当前本地改版：`product-first-20261105`，**待验收、未发布**。线上仍为 `clear-flow-20261103`，GitHub Pages 沿用 `main:/docs`。本轮只向独立输出目录构建，不覆盖 `docs/`；本轮状态与上一版发布回执分开记录。

**组织客户和个人参与者共用自然的产品介绍，不在前台设置 B/C 身份区隔。** 主导航为首页／AI影像馆／高定AI影像／我的。两产品先给出清楚定义和四项具体亮点，再展示场景启发；影像馆在案例内体验，高定进入团队咨询。“我的”承接灵感收藏、我的体验、我的需求。

- [13 产品介绍优先与“我的”闭环](13-product-first-mobile-20261105.md)：当前结构优先，含产品定义与亮点、三类返回和本机收藏边界。
- [本轮验证记录](verification-product-first-20261105.md)：记录本轮实际构建与浏览器验证，不借用历史通过结果。
- [12 产品、场景案例与体验合并](12-case-journey-20261105.md)：延续四案例配置、八案内容和内嵌体验，页面介绍与“我的”行为由 13 更新。
- [11 清晰主线与统一体验](11-clear-flow-20261103.md)、[01 页面与路由](01-product-and-routes.md)：历史结构与路由兼容背景；与本轮冲突处以 13 和源码为准。
- [已发布 clear-flow 回执](release-clear-flow-20261103.md)：当前线上版本的提交、构建与验证依据。
- [10 完整场景策划与手机图解](10-mobile-scene-plans-20261101.md)：既有策划依据；影像馆四案现以用户 DOCX 后半 H5 呈现稿为准。
- [08 B端产品结构](08-b2b-product-structure-20261101.md)：历史产品分工；[07 两种玩法](07-product-experience-local-20261030.md)：历史体验基线，不作为当前前台身份划分。
- [02 前端交互与状态](02-frontend-behavior.md) · [03 后端接入边界](03-backend-integration.md) · [业务与接口缺口](../DEVELOPMENT_DECISIONS.md)：延续适用的服务边界，旧页面结构以 13 覆盖。
- [04 验收与问题](04-acceptance-and-issues.md) · [05 素材与交付](05-assets-and-delivery.md) · [06 深浅色与UI](06-color-themes.md)：历史依据及未完成服务；当前明亮风格与布局以源码和 13 为准。

## 当前开发重点

1. 两产品先说明产品定义与四项实质亮点，再进入场景启发；手机端用“产品介绍／场景启发”轻目录定位，介绍不以场景枚举代替产品说明。
2. 原四个影像馆案例与四个高定案例保留，作为可按需求拓展的参考；影像馆配置继续依据 DOCX 后半 H5 稿，高定仍由团队按需求报价。
3. “我的”分为灵感收藏、我的体验、我的需求。收藏重开案例后返回收藏；体验恢复对应设定与照片；需求恢复后可继续修改。
4. 仅合法案例 ID 收藏写入本机 `localStorage`。失败时提示本次浏览保留；体验设定、照片与需求不持久化，刷新清空。
5. 本轮未生成新图，沿用现有参考素材，不作为视频、已交付案例或正式样片；品牌与 IP 使用范围按项目确认。
6. 未上线能力在实际体验或咨询动作处如实说明；工程自检、线上部署、真实服务、真机和用户验收分别记录。

## 本地启动与验证

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4198 --strictPort
npm run typecheck
npm run test:content
npx vite build --outDir outputs/product-first-20261105/build
```

服务启动后，本地入口为 `http://127.0.0.1:4198/ai-image-hall-frontend-prototype/?version=product-first-20261105#/`。本轮输出目录为 `outputs/product-first-20261105/`，构建目录为其中的 `build/`。不运行会覆盖 `docs/` 的 `npm run build` 作为本轮本地验证。

本轮已通过类型检查、**30 项内容测试**与独立构建；手机视口和主要返回链路已检查，详见[验证记录](verification-product-first-20261105.md)。用户最终验收未完成，本轮未发布。

旧版完整浏览器套件尚未整体迁移，不将其历史通过记录沿用为本轮结果。真实上传、生成、领取、账户、支付、订单、正式样品和咨询接收仍未接入；需求当前只在本机整理和复制。

## 历史参考

[case-journey 改版说明](12-case-journey-20261105.md)与[验证记录](verification-case-journey-20261105.md)保留此前本地八案例和内嵌体验的实现依据。[clear-flow 改版说明](11-clear-flow-20261103.md)与[发布回执](release-clear-flow-20261103.md)保留已发布版本“选需求 → 看方案 → 整理需求”和模板／自定义统一体验的历史记录。[scene-plans发布回执](release-scene-plans-20261101.md)、[scene-plans验证回执](verification-scene-plans-20261101.md)、[09 官网式交互](09-apple-story-and-interactions-20261101.md)、[官网式回执](verification-apple-story-20261101.md)、[B端回执](verification-b2b-20261101.md)和[10月30日回执](verification-local-20261030.md)仅记录各自版本，当前页面结构与来源规则以 13 和源码为准。
