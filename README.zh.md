# DeepSeek 余额悬浮窗

一个适用于 DeepSeek Harness（DSH）Desktop 的悬浮 HUD 组件：DeepSeek 账户余额始终可见，
无需打开 platform.deepseek.com。

**语言：** [English](README.md) · [Русский](README.ru.md) · [中文](README.zh.md)

## 功能

- 右下角的胶囊：显示余额和货币；圆点颜色表示 正常 / 余额过低 / 错误 / 数据过期。
- 点击胶囊打开卡片：充值余额、赠送余额、从组件开始运行起的估算花费、最后更新时间，
  以及 **用量** 和 **充值** 链接。
- 齿轮打开设置：刷新间隔（30 秒 – 15 分钟）、预警阈值、货币（自动 / USD / CNY）、
  界面语言（自动 / Русский / English / 中文）、重置位置。
- 组件会记住拖动后的位置；按 Esc、点收起按钮、点标题或点卡片外部都能收回到胶囊。
- 界面支持俄语、英语和中文，并自动跟随 DSH 和系统语言（俄语系统会显示俄语，
  尽管 DSH 本身只内置 zh/en）。

## 工作原理

- 插件的 Host 半部分读取 DSH 中已保存的 DeepSeek API 密钥（`DEEPSEEK_API_KEY`，
  缺省时使用同名环境变量），并请求 `GET https://api.deepseek.com/user/balance`。
- 密钥始终留在 Host：浏览器只通过同一 Host 受保护的 `/api` 通道拿到金额和货币。
- 响应缓存 15 秒，多个窗口不会反复请求 API。
- “已用自 …”是根据组件运行期间余额变化估算的（余额下降即花费，上升即充值）。
  平台上的精确花费只在 DeepSeek 网页控制台可见，API 密钥无法获取。

## 安装

**从 GitHub 安装（推荐）：**

1. 打开 DSH Desktop → **Plugins** → **Add plugin**。
2. 选择 **Install a third-party plugin**，粘贴仓库地址：
   `https://github.com/imlineking/dsh-deepseek-balance-hud`。
3. 安装后确认插件行已启用。

**从本地文件夹安装：** 点击 **Add plugin**，选择解压后的插件目录（包含 `package.json`）。

**从发布包安装：** 从 [Releases](https://github.com/imlineking/dsh-deepseek-balance-hud/releases)
下载 `dsh-deepseek-balance-hud-1.0.0.tgz`，在同一个 **Add plugin** 对话框中指定该文件。

> 需要支持插件的 DSH Desktop（`engines.dsh`：`^0.2.3-alpha.4`）以及保存在 DSH 中的
> DeepSeek API 密钥：**Settings → Models → DeepSeek API key**。

## 设置

所有设置都在组件内完成（齿轮图标）。设置和位置保存在页面的本地存储中，
API 密钥不属于组件设置。

## 限制

- 余额是 API 密钥对应的 DeepSeek 钱包（充值 + 赠送）。多币种钱包一次显示一种：
  优先 USD，否则显示第一个可用钱包。
- “今日”是估算值，不是平台的精确数字。
- 组件不会向任何模型发送内容，也不会修改用户数据；禁用插件后组件及其路由会一起消失。

## 许可

MIT — 见 [LICENSE](LICENSE)。
