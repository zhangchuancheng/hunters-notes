# 猫车指南

**[打开在线图鉴](https://zhangchuancheng.github.io/hunters-notes/)** · [高清原图模式](https://zhangchuancheng.github.io/hunters-notes/?hd=1)

默认的快速版按屏幕尺寸加载插画，滚到卡片或页底时再加载相应图片。打开「图鉴说明」可以切换画质。高清版使用原始图片，两种模式共用本机浏览器里的收藏。想保留优化前的整套网页，可以下载 [高清原版存档](https://github.com/zhangchuancheng/hunters-notes/tree/hd-2026-12-15)。

收录《怪物猎人 世界·冰原》《崛起·曙光》和《荒野》共 183 条大型怪物攻略。选择作品，搜索怪物名、别名、招式或素材，就能查看弱点部位、属性、武器建议和招式应对。

每条攻略的「实战打法」都有四格动作图解。点开和刚才那招最像的一格，看看往哪躲、什么时候能还手。点「上一张」「下一张」或按左右方向键切换。下方的「招式详解（文字版）」保留了完整说明。

想用自己的武器，打开「武器选择」切换武器，查看短暂空档和怪物倒地时分别能打哪里。也可以用空格组合关键词搜索，例如「灭尽龙 白刺」。

- [世界·冰原 · 灭尽龙](https://zhangchuancheng.github.io/hunters-notes/#w-nergigante)
- [崛起·曙光 · 泡狐龙](https://zhangchuancheng.github.io/hunters-notes/#r-mizutsune)
- [荒野 · 锁刃龙](https://zhangchuancheng.github.io/hunters-notes/#a-arkveld)

在电脑上，把鼠标停在怪物图标上半秒即可查看手绘形象。手机上可在攻略页点「查看萌图」。收藏保存在当前浏览器中。

## 本地使用

下载整个仓库后，直接用浏览器打开 `index.html` 即可。站点运行时无需安装依赖。修改 `tools/` 内的攻略资料后，用 Python 3 运行 `python tools/build.py` 更新 `monsters.js`。已安装 Playwright 和 Chrome 的环境可以运行 `python tools/verify.py` 做离线检查。

`tools/world.txt`、`tools/rise.txt` 和 `tools/wilds.txt` 各行用空格分隔怪物名、属性、部位、推荐武器、准备项、关键打法、危险动作、应对和可选别名。关键打法用 `标题|正文`，会同时显示在实战页和推荐武器页。

`tools/encounters/` 按作品整理，每行依次为怪物名、参考链接、开局示范、出手时机、短暂空档的目标、倒地目标，之后至少写三组实战问题与应对。各字段用竖线分开，正文用 `\n` 换段。`tools/preparation.txt` 以道具名或技能名为键，个别怪物以条目 ID 单独说明用法。

`tools/illustrations.json` 按图集文件名和怪物条目 ID 关联动作图。每格依次记录招式序号、短标题、应对提示和原图中的左上角坐标及宽高。序号 0 指向危险动作，其余从 1 开始对应同一作品的招式详解。原图放在 `assets/doodles/`。

## 图片维护

保留 `assets/` 下的高清原图。更新 PNG 或图标后，在装有 Node.js 和 sharp 的环境里运行 `node tools/images.cjs` 重建 `assets/web/` 下的 WebP 和 AVIF。原有的 WebP 招式图集由两个版本共用，无需重复转码。

在线版的 `sw.js` 只缓存访问过的压缩图片。替换同名图片时递增 `sw.js` 中的缓存版本号，让浏览器在新版本生效后清理旧图。HTML、脚本和攻略数据由浏览器正常加载。

## 资料与插画

本项目是非官方玩家图鉴。游戏名称、角色和原版图标归相应权利人所有。资料与图标来源见网站的「图鉴说明」及每条攻略下方的链接。地景和萌图由 AI 辅助绘制。字体许可见 [OFL.txt](assets/OFL.txt)。
