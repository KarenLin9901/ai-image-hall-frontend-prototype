# product-first-20261105 本地验证

日期：2026-11-05。结论：本地实现和下列检查通过，用户最终验收待完成；未提交、推送或发布。线上仍为历史 clear-flow 版本。

## 产品与浏览链路

- 两产品默认进入产品介绍；产品定义、解释与四项具体亮点先于四个场景案例。首页以产品区别引导选择。
- 390px 检查 AI影像馆与高定介绍首屏；紧凑概念图之后即可看到亮点。产品介绍/场景启发锚点及选中状态正常，标题位于固定目录下方。
- 收藏品牌案例后，进入“我的收藏”，刷新仍保留；重开案例能返回收藏分区。
- 品牌主题选择“高定礼服/优雅回眸”，跳过选填照片，形成主角设定；从结果进入“我的体验”，继续时恢复原设定，并能返回我的体验。
- 家庭纪念案例进入需求表，填写明确标为验收测试的文本，预览需求单后进入“我的需求”；重新进入表单保留文字，返回我的需求。
- 从收藏中的家庭案例进入咨询，返回案例再返回收藏，来源未丢失。
- 无产品参数的旧 `/cooperate` 入口显示通用“整理你的影像需求”，不误称为活动专属服务。
- 验收创建的两条收藏已通过界面取消，测试体验和需求已刷新清空；空状态不展示虚构账户、作品或订单。

## 屏幕与错误检查

- 320×740：检查首页、两产品、我的收藏/体验及活动需求表；所检查页面 `scrollWidth === innerWidth`。产品末尾行动按钮可完整露出，底部导航不遮挡末尾内容。
- 390×844：检查两产品、案例、收藏、需求及上述返回链路，无横向溢出。
- 1280×900：检查 AI影像馆桌面兼容布局，无横向溢出。
- 当前浏览器错误日志为空；测试结束恢复默认视口，预览停留在 AI影像馆介绍页。
- 本轮为浏览器视口测试，不等于 iOS/Android 真机或完整无障碍验收。

## 自动检查与构建

| 检查 | 结果 |
| --- | --- |
| `npm run typecheck` | 通过 |
| `npm run test:content` | 30/30 通过 |
| `npx vite build --outDir outputs/product-first-20261105/build` | 通过，59 modules |
| `git diff --check` | 通过 |
| `git status --short -- docs` | 无变化 |

最终独立构建资源：`index-DI_80AI8.css`、`index-9ugY0l2c.js`。构建未写入 GitHub Pages 的 `docs/`；独立复核记录的 docs 前后 95 文件内容摘要相同（SHA256 `01d8fa5f8da7681101bfda8a1107ed669825402ae8e4f7ff2d8f8065bc33178b`）。

内容测试覆盖新产品顺序与定义、收藏 ID 校验和存储异常恢复、我的各入口及咨询来源返回。存储异常仅以测试替身验证，没有伪称在浏览器重现系统配额故障。本轮没有重新选择照片；照片处理逻辑保留，历史照片验证不冒充本轮结果。旧版完整浏览器套件未整体迁移，未运行 `npm test`。

## 截图

截图保存在 [evidence/product-first-20261105](evidence/product-first-20261105/)：

- [AI影像馆介绍 390px](evidence/product-first-20261105/hall-product-390.png)
- [高定介绍 390px](evidence/product-first-20261105/bespoke-product-390.png)
- [场景启发 390px](evidence/product-first-20261105/hall-scenes-390.png)
- [收藏列表 390px](evidence/product-first-20261105/mine-saved-390.png)
- [需求列表 390px](evidence/product-first-20261105/mine-requests-390.png)
- [体验续接 320px](evidence/product-first-20261105/mine-experience-320.png)
- [首页 320px](evidence/product-first-20261105/home-320.png)
- [高定介绍 320px](evidence/product-first-20261105/bespoke-product-320.png)
- [高定亮点 320px](evidence/product-first-20261105/bespoke-highlights-320.png)
- [空状态 390px](evidence/product-first-20261105/mine-empty-390.png)
- [桌面兼容 1280px](evidence/product-first-20261105/hall-product-1280.png)

收藏、体验和需求列表截图含本轮测试状态，已在验证后清理，不代表真实用户数据或已完成服务。

## 可用边界

收藏仅在当前浏览器保留案例 ID；体验与需求在本次浏览内可续接，刷新清空。照片不上传，视频生成、成片领取、账户、订单和正式咨询接收均未开放。沿用现有参考图，本轮未生成新图或视频。

本地入口：`http://127.0.0.1:4198/ai-image-hall-frontend-prototype/?version=product-first-20261105#/hall`。
