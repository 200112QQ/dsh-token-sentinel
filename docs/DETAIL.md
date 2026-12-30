> **重要提示**：本插件根据本地已记录的 Token 用量，在请求发出前检查上限；它不是绝对的硬性费用封顶。单次请求跨越上限、多个请求并发、服务商未返回用量、统计数据异常或插件检查失败，都可能导致实际用量超过设定值。同一 API Key 的其他调用也不会被本插件统计。请以服务商账单为准，并结合服务商提供的预算、额度或余额限制使用。Token 上限与人民币费用上限不是同一回事。

# 用量哨兵 · Token Sentinel

## 简体中文

**发现提供商。** 在 DSH 中配置提供商后点击「刷新」。用量哨兵按真实 ID 合并已注册适配器、设置中声明的模型和本地历史，用用户填写的名称显示分组。凭据仅显示配置标识；账号认证单独标记。新提供商默认启用且不限量。移除尚无统计、无规则的测试提供商后，刷新会同步移除其分组。有历史或规则的模型仍可查看。相同模型名在不同提供商下独立统计。

**阅读卡片。** 汇总区显示今日、本月、累计用量和调用数。「已跟踪模型数」只统计已有历史的模型。提供商模型数包含目录中的模型。超过六个模型时，优先展示有历史、DSH 默认或子智能体已勾选，以及设有限额或停用规则的模型。其余可逐批展开，也可按名称搜索。

**上限与开关。** 模型用量达到 80% 时显示黄色提醒，达到 100% 后拦截下一次请求。上限基于已经返回的输入与输出 token；跨过上限的那次响应会完整计入。每日、每月、累计可以分别设置，0 或留空表示不限。提供商总开关优先于单模型开关，恢复提供商后继续使用原来的单模型规则。插件拦截时不会切换模型或重试。清零需确认，仅重置所选模型的用量。

**语言与数据。** 在 DSH 中选择简体中文或英文，面板、侧边栏、拦截提示和 CSV 列名会使用相应语言。中文按万、亿缩写，英文按 K、M 等单位缩写。提供商自定义名称和模型 ID 保留原文。数据保存在本机的 `plugin-data/dsh-usage-stats/usage.json`，格式沿用旧版。仅统计 DSH 调用，未返回用量的调用单独计数。

## English

**Provider discovery.** Configure a provider in DSH Settings and click **Refresh**. Token Sentinel joins active adapters, configured models and local history by provider ID. Cards show the configured display name and credential configuration ID or account sign-in. New providers start enabled, with unlimited usage. Removing an unused provider with no rules removes its card on refresh. Historical models and rules remain accessible. Models with the same name under different providers are tracked independently.

**Reading the cards.** The summary shows daily, monthly and lifetime usage and call counts. Tracked models have local history. A provider’s model count includes its catalog. Lists longer than six initially show models with usage, the DSH default and selected subagent models, and models with limits or a disable rule. Reveal the rest in batches or use search.

**Limits and switches.** At 80% the bar turns yellow. At 100% the next request is blocked before dispatch. Limits use reported input and output tokens; a response that crosses the threshold is counted in full. Set daily, monthly and lifetime caps independently. Leave a field blank or enter 0 for unlimited usage. The provider switch overrides individual switches. Re-enabling a provider restores its previous per-model rules. The plugin does not retry or switch models after blocking a request. Resetting usage requires confirmation and affects only the chosen model.

**Language and storage.** Choose English or Simplified Chinese in DSH to localize the panel, sidebar, block messages and CSV headings. English uses compact units such as K and M; Chinese uses 万 and 亿. Custom provider names and model IDs retain their original spelling. The existing local JSON format and path, `plugin-data/dsh-usage-stats/usage.json`, are preserved. Only calls through DSH are tracked. Calls without reported usage are counted separately.

## 批量设置 · Batch settings

在提供商卡片点击「批量设置」。勾选模型，或使用全选、反选、只选已用过的、只选未设上限的。选择和提交均以当前搜索结果为范围，包含尚未展开的匹配模型。修改搜索条件时，其他模型的勾选会保留，重新匹配后可继续使用。选择周期并输入数值并选择单位，确认后仅覆盖该周期。清除上限会移除所选模型的三个周期上限。也可批量启用或禁用，提供商总开关仍优先。操作完成后保留勾选。

Open **Batch settings** on a provider card. Select models individually or use **Select all**, **Invert selection**, **Select used only** or **Select unlimited only**. Selection shortcuts and submitted changes apply to the current search results, including matching models still under **Show more models**. Selections outside the filter are retained for when they match again. Choose a unit, enter an amount and pick a period to replace that period's limit. **Clear limits** removes all three limits. You can also enable or disable the selected models, subject to the provider switch. Selections remain after confirmation and completion.

单模型和批量上限默认以万为单位。可切换到个、千、万、十万、百万、千万或亿。输入 100 并选择「万」，实时预览为 1,000,000 tokens。保存时使用预览中的整数 tokens，重新编辑时自动选择合适的单位。单模型留空或输入 0 可清除对应周期上限，批量清除使用「清除上限」。

Single-model and batch limits default to 10K. The unit menu offers 1, K, 10K, 100K, M, 10M and 100M. For example, 100 × 10K previews and saves 1,000,000 tokens. Existing limits reopen in a suitable unit. Clear an individual limit with a blank or zero, or use **Clear limits** in batch mode.
