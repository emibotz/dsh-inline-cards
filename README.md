# DSH 对话内互动卡片

> **AI 制作：GPT-6.2-Sol（在 DeepSeek Harness 中制作）**  
> 项目维护：[emibotz](https://github.com/emibotz) · MIT

把模型回答中的 `dsh-card` JSON 围栏渲染成聊天正文内的互动卡片。支持滑块、下拉框、网格复选框、即时计算、矩形图和「恢复默认」。默认样式跟随 DSH 主题，不需要模型编写 CSS。

## 本地安装

在 DSH 的插件管理中安装本仓库目录作为 bundle，启用后按管理器提示重启 DSH Desktop。已在 DSH Desktop `2.0.24-next` 的 Web 界面验证；其他版本尚未验证。

## 快速试用

让模型把下面这段围栏原样放在**回答正文**里，不要再包一层代码块：

```dsh-card
{"version":1,"title":"每周游戏时间","inputs":[{"type":"slider","id":"hours","label":"每天几小时","min":0,"max":8,"step":0.5,"default":2}],"outputs":[{"label":"每周合计","expr":["*","hours",7],"unit":"小时"}],"reset":{"label":"恢复默认"}}
```

默认显示 14 小时；滑块调到 4 后显示 28 小时。卡片生成完成后才渲染，无效数据回退为原始代码块。卡片本身随消息保留，操作后的参数不会持久化。

卡片只接受受限的声明式数据，不执行模型生成的 HTML 或 JavaScript，不调用工具或进行网络操作。

## 让其他模型生成卡片

把[技能目录](docs/dsh-inline-cards/)放进 DSH 的本地 `skills` 目录，再让模型使用 `dsh-inline-cards` 技能。也可以直接把[技能说明和完整协议](docs/dsh-inline-cards/SKILL.md)交给模型。安装 bundle 不会自动安装技能，技能也不会替代前端渲染插件。

## 开发与测试

无需安装运行依赖或构建。运行 `node --test client.test.js` 检查围栏注册、输入联动、重置和矩形网格。自动化测试不取代实际 DSH 页面的界面验收。

## 许可证

[MIT](LICENSE)
