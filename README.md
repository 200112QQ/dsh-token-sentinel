# 用量哨兵 · Token Sentinel

DeepSeek Harness 本地插件。按提供商和模型查看 token 用量，在请求发出前执行每日、每月和累计上限，也可以单独停用模型或整个提供商。


![Token Sentinel](docs/poster.jpg)

![Overview](docs/screenshot-overview.png)

![Models](docs/screenshot-models.png)

![Batch settings](docs/screenshot-batch.png)

![Limits](docs/screenshot-limits.png)


> **重要提示**：本插件根据本地已记录的 Token 用量，在请求发出前检查上限；它不是绝对的硬性费用封顶。单次请求跨越上限、多个请求并发、服务商未返回用量、统计数据异常或插件检查失败，都可能导致实际用量超过设定值。同一 API Key 的其他调用也不会被本插件统计。请以服务商账单为准，并结合服务商提供的预算、额度或余额限制使用。Token 上限与人民币费用上限不是同一回事。

## 使用

1. 在 DSH 的插件页面添加本目录。已有 `dsh-usage-stats` 安装可直接更新并重启 DSH。
2. 打开侧边栏的「用量哨兵」。面板跟随 DSH 的语言设置切换简体中文和英文。
3. 在 DSH 设置中添加提供商或凭据，然后在面板点击「刷新」。展开提供商可查看模型、设置上限或切换启用状态。长列表优先显示已使用、已选择或设有规则的模型。通过「显示更多模型」或搜索可找到其余模型。
4. 保留原包名、加载 ID 和数据目录 `plugin-data/dsh-usage-stats/usage.json`。升级无需迁移数据。只统计经过 DSH 的调用，账户总用量以服务商控制台为准。

## English

> **Important**: This plugin checks limits before dispatch based on locally recorded token usage. It is not an absolute hard spending cap. A single large request, concurrent requests, missing usage data from the provider, corrupted local stats, or a failed check can all let actual usage exceed the limit. Other calls using the same API key are not counted. Always rely on the provider's billing, and combine this with the provider's own budget, quota, or balance limits. A token limit is not the same as a money limit.



Token Sentinel tracks local token usage by provider and model. It enforces daily, monthly and lifetime limits before dispatch and lets you disable a model or an entire provider.

1. Add this directory through the DSH Plugins page. Existing `dsh-usage-stats` installations can update in place and restart DSH.
2. Open **Token Sentinel** in the sidebar. The panel follows the DSH language setting and supports English and Simplified Chinese.
3. Add a provider or credential in DSH Settings and click **Refresh**. Expand its card to set limits or toggle models. Long lists prioritize used models, DSH selections and models with rules. Use **Show more models** or search for the rest.
4. The package ID and local store remain `dsh-usage-stats` and `plugin-data/dsh-usage-stats/usage.json`. Existing usage and rules need no migration. Provider dashboards give the full account total.

## 开发 · Development

编辑 `client.js` 或 `locale/*.json` 后运行 `npm run build`，生成 DSH 加载的 `lib/client.js`。构建只使用 Node.js 内置模块。`npm pack` 会在打包前重新构建。

Run `npm run build` after editing the browser source or translations. The generated client is included for direct installation. The prepack script rebuilds it for distribution.

[使用详情 / Detailed guide](docs/DETAIL.md)

## 批量设置 · Batch settings

在提供商卡片点击「批量设置」。勾选模型，或使用全选、反选、只选已用过的、只选未设上限的。选择和提交均以当前搜索结果为范围，包含尚未展开的匹配模型。修改搜索条件时，其他模型的勾选会保留，重新匹配后可继续使用。选择周期并输入数值并选择单位，确认后仅覆盖该周期。清除上限会移除所选模型的三个周期上限。也可批量启用或禁用，提供商总开关仍优先。操作完成后保留勾选。

Open **Batch settings** on a provider card. Select models individually or use **Select all**, **Invert selection**, **Select used only** or **Select unlimited only**. Selection shortcuts and submitted changes apply to the current search results, including matching models still under **Show more models**. Selections outside the filter are retained for when they match again. Choose a unit, enter an amount and pick a period to replace that period's limit. **Clear limits** removes all three limits. You can also enable or disable the selected models, subject to the provider switch. Selections remain after confirmation and completion.

单模型和批量上限默认以万为单位。可切换到个、千、万、十万、百万、千万或亿。输入 100 并选择「万」，实时预览为 1,000,000 tokens。保存时使用预览中的整数 tokens，重新编辑时自动选择合适的单位。单模型留空或输入 0 可清除对应周期上限，批量清除使用「清除上限」。

Single-model and batch limits default to 10K. The unit menu offers 1, K, 10K, 100K, M, 10M and 100M. For example, 100 × 10K previews and saves 1,000,000 tokens. Existing limits reopen in a suitable unit. Clear an individual limit with a blank or zero, or use **Clear limits** in batch mode.

> This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.
>
> 本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示插件信息。
