# Job Opening Email Monitor

一个帮你持续追踪已筛选招聘页面的 Chrome 插件。

**用户自行先筛选值得关注的机会，插件负责后续重复检查，并按照用户设定的频率持续推送Job Openings网页至用户邮箱。  
以最快的速度关注到梦司的岗位更新。**  

[English](README.md) · [详细安装配置](docs/SETUP.zh-CN.md) · [技术结构](docs/ARCHITECTURE.md) · [隐私说明](PRIVACY.md)

## 用户指南（PDF）

点击下方 PDF，查看带界面截图的安装、配置和使用指南：

- [中文用户指南（PDF）](docs/USER-GUIDE.zh-CN.pdf)
- [English User Guide (PDF)](docs/USER-GUIDE.en.pdf)

当前指南使用插件界面渲染的演示截图。

## 功能

- 手动保存招聘页或 JD，支持编辑、置顶、删除和关键词过滤。
- 早晚定时检查，也可以手动检查；首次建立基准，之后比较页面文字变化。
- 通过自己的 Google Apps Script 发送 Gmail 汇总；失败页面每个网址每 24 小时最多提醒一次。
- 尝试识别 JD 发布时间。
- 可选 AI 岗位研究和公开职业联系方式线索查询。
- 中英文界面与提醒邮件。

## 安装

1. 下载项目 ZIP 并解压。
2. 在 Chrome 打开 `chrome://extensions/`，开启开发者模式。
3. 点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的目录。
4. 打开插件设置，配置自己的 Gmail 发信服务；AI 功能另填自己的 API Key。
5. 打开想追踪的页面，在插件内选择「用当前网页」并保存。

无需编译。详细步骤见[安装配置指南](docs/SETUP.zh-CN.md)。

## 使用限制

Chrome 需要运行，电脑需要联网且唤醒。闹钟首次按本地 9:00 / 21:00 设置，之后每 24 小时重复；切换时区或夏令时后建议重新保存设置。页面文字有变化不一定代表新增岗位。登录限制、网站拦截、动态广告都可能影响结果。

发布时间和 AI 研究结果需要人工确认，邮箱格式猜测不是已验证邮箱。AI 报告 prompt 目前仍以中文为主。第三方服务额度和价格请查看各自账户。

## 开发

需要 Node.js 20+ 和 Python 3；无需安装 npm 依赖。

```sh
npm run check
npm test
npm run package
```

项目根目录保留原版 v1.3.7 插件代码；`apps-script/` 是发信脚本，`docs/` 是文档，`scripts/` 是检查与打包工具。未包含个人邮箱、密钥、监控列表、旧版本 ZIP 或 Mac 临时文件。

代码可供查看；使用、修改或再分发的授权见 [LICENSE](LICENSE)。
