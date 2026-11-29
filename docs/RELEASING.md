# 发布与投稿

1. 将本插件目录单独上传到公开 GitHub 仓库（建议 `emibotz/dsh-inline-cards`），添加 `dsh-plugin` topic；只上传这个目录，不要上传整个工作区。
2. 运行 `npm test` 与 `npm pack --dry-run --ignore-scripts`。目前包名为 `@local/dsh-inline-cards`，`private: true` 有意阻止误发 npm；目录市场支持 GitHub 源码安装，不必改包名或发布 npm。推荐在干净的 DSH 配置中验证公开来源安装，再投稿。
3. 仓库公开满一天后，按 [目录贡献指南](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) 向 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pulls) 提交 PR，不手改目录生成的 README。市场入口依据：[DSH Market 投稿说明](https://github.com/dsh-market/dsh-market/blob/main/README.zh.md#提交你的插件)。
4. 若源码无法安装，再按贡献指南附 GitHub Release 的 HTTPS `.tgz` 链接；不要预填不存在的资源。审核与实际收录由目录维护者处理。

## 条目草稿

若采用建议仓库名，文件名为 `data/plugins/emibotz__dsh-inline-cards.yml`。创建仓库后核对 URL，（如实际仓库名不同，同步替换文件名、`url` 和 `name`）：

```yaml
url: https://github.com/emibotz/dsh-inline-cards
name: emibotz/dsh-inline-cards
category: ui
description:
  en: Turn dsh-card Markdown blocks into interactive calculators and rectangle diagrams inside DSH chat.
  zh: 将 dsh-card 代码块渲染成 DSH 对话内的互动计算卡和矩形图。
```
