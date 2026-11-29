---
name: dsh-inline-cards
description: "在已启用互动卡片插件的 DSH 对话正文中生成 dsh-card；适用于可调参计算器、下拉选项联动、矩形与单位网格演示，或用户明确要求对话内互动卡片时。"
---

# DSH 对话内互动卡片

这是已安装并启用 `@local/dsh-inline-cards` 的 DSH Web 界面的输出协议。直接在**最终回答**里写语言名为 `dsh-card` 的 Markdown 代码围栏，内部只有严格 JSON（无注释、尾随逗号或其他围栏）。不要再包一层代码块。生成完成后插件渲染；插件未启用或数据无效时用户看到原始代码。卡片旁给出一句用途或默认结果，不让纯文本客户端丢掉关键内容。

## 协议 v1

- 根对象：`version: 1`、非空 `title`（≤120 字符）、可选 `description`（非空，≤1000 字符）、`inputs`（0–8 项）、`outputs`（1–8 项）。整段 JSON ≤8192 字符。
- 输入共同字段：`id`（匹配 `^[a-zA-Z][a-zA-Z0-9_]{0,31}$`，全卡唯一）、`label`（非空，≤80 字符）。
- 滑块：`type: "slider"`，数字 `min`、`max`、`step`、`default`；`min < max`、`step > 0`、`(max-min)/step ≤ 10000`；默认值在范围内且对齐步长。优先选易理解的范围。
- 下拉框：`type: "select"`，数字 `default`，`options` 是 1–20 个 `{ "label": "选项", "value": 3 }`，标签非空且 ≤80 字符，数字值互异，默认值必须在选项里。
- 复选框：`type: "toggle"`，布尔 `default`；仅用于控制图形的网格，不参与数值表达式。
- 结果：`label`（非空，≤80 字符）、`expr`、可选 `unit`（非空，≤24 字符）。表达式是数字、滑块/下拉框的 ID，或 `[运算符, 左操作数, 右操作数]`。只允许 `+ - * /`。所有数值字面量有限且绝对值 ≤1e9；表达式深度 ≤10，结果和图形共用 128 节点上限。尽量避免参数组合产生除零。
- 可选 `figure`：仅支持 `{"type":"rectangle","label":"矩形","width":"w","height":"h","grid":"grid"}`。`label` 必填（非空，≤120 字符）；宽高都是数值表达式，建议保证正值。`grid` 可省略（默认显示），也可引用一个 toggle ID。图形等比适配画布，网格太密时会隐藏。
- 可选 `reset: {"label":"恢复默认"}`：至少有一个输入才可使用，标签非空且 ≤80 字符。这是唯一支持的按钮行为，只重置当前卡。切出再打开时，参数也可能恢复默认，并不保存用户操作。
- 外观由 DSH 主题和插件统一控制；不要生成 HTML、SVG、CSS、JavaScript、任意按钮动作、工具调用、联网行为或未支持的字段。

## 示例：矩形计算器

```dsh-card
{
  "version": 1,
  "title": "矩形计算器",
  "description": "拖动宽高滑块；每格边长为 1 厘米。",
  "inputs": [
    {"type":"slider","id":"w","label":"宽（厘米）","min":1,"max":20,"step":1,"default":12},
    {"type":"slider","id":"h","label":"高（厘米）","min":1,"max":20,"step":1,"default":8},
    {"type":"toggle","id":"grid","label":"显示单位网格","default":true}
  ],
  "reset":{"label":"恢复默认"},
  "outputs":[
    {"label":"面积","expr":["*","w","h"],"unit":"cm²"},
    {"label":"周长","expr":["*",2,["+","w","h"]],"unit":"cm"}
  ],
  "figure":{"type":"rectangle","label":"矩形","width":"w","height":"h","grid":"grid"}
}
```

## 示例：下拉选项联动

```dsh-card
{
  "version":1,
  "title":"这周玩多久？",
  "inputs":[
    {"type":"slider","id":"hours","label":"每天玩几小时","min":0,"max":8,"step":0.5,"default":2},
    {"type":"select","id":"days","label":"每周玩几天","default":3,"options":[{"label":"3 天","value":3},{"label":"5 天","value":5},{"label":"7 天","value":7}]}
  ],
  "outputs":[{"label":"每周游戏时间","expr":["*","hours","days"],"unit":"小时"}]
}
```
