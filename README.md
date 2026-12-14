<img src="assets/don.png" alt="Q 版堂吉诃德" width="88" align="right">

# 镜牢手册 · 西西弗之镜

《Limbus Company》镜像迷宫中文离线图鉴。为 15 层满制约路线设计，可以边打边查卡包、饰品和合成门槛。

**本版仅适用于「西西弗之镜」赛季（镜像迷宫第 8 赛季，MD8）。** 换季后，卡包楼层、饰品效果、合成条件和制约规则可能变化。手册不会自动更新。

[**下载 Windows 完整包**](https://github.com/rumia-777/limbus-mirror-guide/releases/latest/download/Limbus-Mirror-Guide-Windows-x64.zip) · [版本与校验值](https://github.com/rumia-777/limbus-mirror-guide/releases/latest) · [使用说明](使用说明.txt) · [素材与署名](NOTICE.md)

## 制作与致谢

手册的程序代码由 AI（OpenAI Codex）编写。卡包、饰品、效果与术语的中文译文采用[都市零协会汉化组（Localize Limbus Company，LLC）](https://github.com/LocalizeLimbusCompany/LocalizeLimbusCompany)的[零协会汉化 2026121201 版](https://github.com/LocalizeLimbusCompany/LocalizeLimbusCompany/releases/tag/2026121201)。感谢零协会全体译者、校对和维护者长期为中文玩家提供汉化！

手册节选、整理了译文，展开术语并按强化等级编排。译文及其改编沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)。队伍标签、合成建议和路线提示由手册另行整理。手册由玩家独立制作，与 Project Moon 和零协会均无隶属关系。

## 开始使用

下载上方 ZIP，完整解压到一个文件夹，双击 **镜牢手册.exe**。Windows x64 桌面版支持置顶、窄窗和截图粘贴，运行需要 .NET Framework 4.8 和 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。如果只想用浏览器，直接打开包里的 **镜牢手册.html** 即可。运行时无需联网、登录或安装游戏。

GitHub 的 Source code 压缩包用于开发。第一次使用请选择 Releases 中的 Windows 完整包。

## 打镜牢时怎么查

| 场景 | 操作 |
| --- | --- |
| 第 10 层还缺核心饰品 | 点第 10 层，再选「本层末次」，检查哪些包后面不会再出现。 |
| 只认得卡面或图标 | 截一张图，回到手册按 Ctrl+V。结果按相似度排列，灰化、遮挡和共用图案会影响准确性。 |
| 黎明事务所打烧震 | 在「流派与队伍」选黎明事务所、烧震和同件兼顾。打开翼形蜡烛核对人数与人格条件。 |
| 找双体系 | 支持烧震、血充、呼破等组合。可按任一流派、同件兼顾或同包覆盖筛选，也能排除随机联动。 |
| 担心合成后丢失加成 | 在「合成对照」查看消耗材料、成品效果、参战或编队人数要求，手动勾选持有材料。 |
| 冲击 15 层 | 在「满制约」逐层查新增规则和累计分值。在「本局记录」标记已选卡包，路线票随之点亮。 |

按 `/` 聚焦搜索，按 `Esc` 返回。车票图标可切换特别车票和经典黑金主题。数据取自 Steam Build 27283367 和 LLC 2026121201 的离线快照，含 127 个卡包、486 件饰品、61 件合成品及 79 个队伍和机制标签。页面展示可出现的范围，获得条件与实际触发以游戏为准。

## 隐私

手册不读取游戏进程和存档，不监控屏幕或剪贴板。手动提供的截图在本机内存比对。收藏、路线、材料、强化和主题保存在当前浏览器或本机 WebView2 配置中，两种入口的记录彼此独立。程序不包含远程统计、自动更新或账号系统。

## 从源码构建

仓库保留源码和结构化图鉴数据。为避免重复分发独立图库，首次构建需从同版本 Release 的 HTML 读取图像表。脚本只解析其中的 JSON，不执行输入页面。使用 Python 3.10 或更新版本，无需安装第三方 Python 包。

```powershell
# 先把同一版本的发行包解压到仓库旁的 release 目录
python build.py --from-html "..\release\镜牢手册.html"

# 后续修改页面只需运行
python build.py

# 在 Windows x64 编译桌面版
.\native\build.ps1 -SourceDir "..\release"
```

省略 `-SourceDir` 时，脚本会从 NuGet 获取固定版本的 WebView2 SDK 并检查 SHA-256。输出位于 `dist/`。构建脚本不会把用户配置写入输出。

可选的界面测试使用 Node.js 22 或更新版本和 Playwright。默认优先尝试已安装的 Edge，也可以运行 `npx playwright install chromium`。

```powershell
npm install --no-save --package-lock=false playwright@1.60.0
node tests/check.cjs
node tests/lineup-test.cjs
node tests/ticket-test.cjs
```

## 许可

[MIT 许可](LICENSE)仅适用于手册自行编写的程序代码。本手册免费提供，含零协会译文的版本限非商业用途。分享译文及其改编时请保留署名、许可链接和修改说明，改编内容按相同许可共享。游戏原作、美术、应用图标和第三方组件各自保留相应权利。详见[来源与许可说明](NOTICE.md)。
