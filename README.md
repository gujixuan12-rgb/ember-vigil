<div align="center">

# 余烬守夜 · Ember Vigil

**守住一团余烬，熬过一整夜的怪潮。**<br>
零依赖、纯 HTML5 Canvas 的网页 roguelike（类吸血鬼幸存者），打开浏览器就能玩，手机也行。

*Guard a dying ember through an endless night. A zero-dependency HTML5 Canvas roguelike — runs in any browser, desktop or mobile.*

<img src="docs/gameplay.webp" width="720" alt="余烬守夜实机画面：中期首领战到后期满屏进化武器">

<br><br>

<a href="https://gujixuan12-rgb.github.io/ember-vigil/"><img alt="▶ 在线试玩（GitHub Pages）" src="https://img.shields.io/badge/%E2%96%B6_%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-GitHub_Pages-ff8a3d?style=for-the-badge" height="40"></a>
&nbsp;
<a href="https://nuomii.top/games/ember-vigil/"><img alt="▶ 正式版（可上排行榜）" src="https://img.shields.io/badge/%E2%96%B6_%E6%AD%A3%E5%BC%8F%E7%89%88-nuomii.top_%C2%B7_%E5%8F%AF%E4%B8%8A%E6%8E%92%E8%A1%8C%E6%A6%9C-7c5cff?style=for-the-badge" height="40"></a>

[▶ 在线试玩（GitHub Pages）](https://gujixuan12-rgb.github.io/ember-vigil/) ·
[▶ 正式版（可上排行榜）](https://nuomii.top/games/ember-vigil/) ·
[更新记录](CHANGELOG.md)

</div>

---

## 截图

| 选择守夜人（传说外观） | 战斗高潮：进化武器满屏 |
|---|---|
| <img src="docs/select.jpg" alt="选角界面"> | <img src="docs/battle.jpg" alt="后期战斗"> |
| **无尽模式首领：时之审判者** | **彩蛋外观「小克」** |
| <img src="docs/boss.jpg" alt="深渊之主·时之审判者"> | <img src="docs/xiaoke.png" alt="彩蛋外观小克"> |

## 怎么玩

- **移动**：`WASD` / 方向键；手机上按住屏幕任意位置拖动。武器全自动攻击。
- **升级**：捡经验宝石升级，三选一（`1`–`4` 快捷键）：新武器、武器升级、被动、后期的「超越」和「遗物」。
- **进化**：武器满级 + 持有对应被动 → 进化成终极形态。
- **目标**：标准模式撑到黎明、击败最终首领；击杀越快，首领越早降临，通关用时计入最速榜。无尽模式没有黎明，坚持得越久越好。
- `Esc` 暂停。金币可以在「永久强化」里买 13 种局外成长，或解锁新角色和外观。

## 内容亮点

| | |
|---|---|
| **8 名守夜人** | 铁誓骑士罗兰、风行游侠希尔、焚火术士伊格、雷鸣祭司卡珊、晨光圣骑奥伦、影刃刺客夜鸦、霜语者薇拉、疯狂炼金师默克。每人有专属初始武器和属性。 |
| **32 套外观 + 1 个彩蛋** | 每名角色 4 套：原装 / 精制 / 史诗 / 传说。传说外观带羽翼、法阵、日轮、星座、雷弧等专属粒子特效。 |
| **11 种武器，全部可进化** | 守护旋刃 → 千刃轮回、连锁闪电 → 雷神之怒、棱镜射线 → 审判之光、天陨星 → 星落之夜…… |
| **13 种被动 + 13 种遗物** | 构筑成型后出「超越」（武器无限强化）和遗物：彗星坠、雷霆刻印、处刑者、时之砂、双生回响、不屈意志…… |
| **弹幕格挡** | 旋刃、战斧、冰环、圣域能挡子弹；护甲提供身体格挡。 |
| **3 张地图 × 3 名首领** | 幽影林地（迷雾）、熔岩荒原（熔岩喷发会烧到敌人）、冰封废墟（暴风雪让所有单位变慢）。 |
| **无尽模式** | 诅咒层层加深；8 种「夜之异变」（血月、迷雾、陨星雨、弹幕之夜、分裂之夜、黄金时刻……）；5 种精英词缀；诅咒加深时裂隙转移，地形和天灾整体换图。 |
| **深渊之主** | 无尽专属的 4 位首领：时之审判者（停滞时间、钟针横扫）、深渊之眼（追踪凝视、地底触手）、万刃君主、虚空吞噬者（黑洞牵引），共 13 种专属招式，第二轮起觉醒。 |
| **彩蛋「小克」** | 被打趴一次就能解锁的神秘外观。它会在连杀时笑出眼睛、头顶冒火星，挨打时 `> <`，倒下时 `× ×`。致敬 Claude Code 的像素吉祥物（形象版权见[许可](#许可)）。 |

## 技术亮点

- **零依赖、零构建**：约 4,600 行原生 JavaScript + Canvas 2D，没有框架、没有打包器、没有一张图片或一个音频文件，全部源码约 340 KB。双击 `index.html` 就能玩。
- **程序化美术**：敌人、首领、地形、角色全部在运行时用代码绘制，再缓存到离屏 canvas（`gfx.js`、`abyss.js`）。角色由部件拼装：身体、头部、发型、手持物、背饰、配色、粒子特效（`heroes.js`），32 套外观都来自同一套绘制器。
- **合成音效**：所有音效用 WebAudio 振荡器加白噪声缓冲实时合成，按音色节流，避免几百个敌人同时死亡时爆音。
- **几百个敌人同屏不卡**：64 px 空间网格做碰撞和索敌；发光效果按颜色预渲染成贴图缓存；地上经验宝石超过 380 颗时自动合并成高阶宝石。
- **打击感**：顿帧（hitstop）、屏幕震动、伤害数字、受击闪白和闪红、击退与挤压形变。
- **首领 AI**：每名首领有自己的招式轮换表：普通首领从新星弹幕、螺旋弹、冲锋、震地、召唤、激光里组合，深渊之主另有时停、钟针扫射、触手潮、黑洞、虚空裂隙等 13 种招式。大招前有预警圈（telegraph），血量过半进入二阶段。
- **一条命令打包成单文件**：`node tools/bundle.mjs` 把所有脚本内联进一个 HTML，可以离线分发。
- **可测试**：URL 带 `#debug` 时暴露 `window.__EV` 调试钩子，配合 Playwright 冒烟测试，能自动开局、召唤首领、模拟通关和失败。

## 本地运行

```bash
git clone https://github.com/gujixuan12-rgb/ember-vigil.git
cd ember-vigil
python3 -m http.server 8000      # 或者直接双击 index.html
# 浏览器打开 http://localhost:8000
```

打包成单文件（输出 `dist/ember-vigil.html`）：

```bash
node tools/bundle.mjs
```

冒烟测试（可选，需要 Playwright）：

```bash
npm i -D playwright && npx playwright install chromium
node tests/smoke.js ./smoke-shots
```

> 开源版的排行榜只记录本机成绩（存在浏览器 localStorage）。想和全服玩家比分，请到 [nuomii.top 正式版](https://nuomii.top/games/ember-vigil/)。

## 文件结构

| 文件 | 内容 |
|---|---|
| `index.html` | 页面结构、HUD、菜单、样式 |
| `data.js` | 角色、武器、被动、遗物、敌人、首领、地图、商店数值 |
| `gfx.js` | 程序化美术：敌人、首领、地形精灵 |
| `abyss.js` | 无尽模式的 4 位深渊之主：数据、造型、实时动画层 |
| `heroes.js` | 32 套角色外观和彩蛋外观的数据、角色绘制器、外观粒子特效、解锁条件 |
| `xiaoke.js` / `poses.js` | 彩蛋角色「小克」的像素绘制库和表情动作库 |
| `xk-hero.js` | 「小克」在战斗里的表情和动作逻辑 |
| `engine.js` | 游戏循环、战斗、AI、特效、音效、界面、积分与本机排行榜 |
| `tools/bundle.mjs` | 单文件打包脚本 |
| `tests/smoke.js` | Playwright 冒烟测试 |
| `docs/` | README 用的动图和截图 |
| `.nojekyll` | 让 GitHub Pages 按原样发布静态文件（仓库根目录即站点） |

## 许可

- **代码**：[MIT](LICENSE) © gujixuan12-rgb。
- **例外：彩蛋角色「小克」**（`xiaoke.js`、`poses.js`、`xk-hero.js` 绘制的形象）是 **Anthropic** 的 Claude Code 官方像素形象（Clawd），版权和商标归 Anthropic 所有，**不在本仓库的 MIT 授权范围内**。这里属于粉丝向同人致敬，与 Anthropic 无官方关联。二次分发或商用时请移除该外观，详见 [NOTICE.md](NOTICE.md)。
- **字体**：ZCOOL QingKe HuangYou、Noto Sans SC、Chakra Petch，均通过 Google Fonts 在线加载（SIL OFL 1.1），仓库不包含字体文件。
- **美术和音效**：全部是代码实时生成的，没有使用第三方素材。

---

## English

**Ember Vigil** is a Vampire-Survivors-like roguelike for the browser, built with plain JavaScript and Canvas 2D. It has no dependencies, no build step and no image or audio files. Everything you see is drawn by code and every sound is synthesized with WebAudio.

- **8 heroes**, each with 4 skins (32 total). Legendary skins have wings, rune circles, orbiting suns and other particle effects.
- **11 weapons, all evolvable**, plus 13 passives, 13 late-game relics and "Limit Break" infinite upgrades.
- **Bullet parry**: blades, axes, frost rings and holy ground block enemy projectiles.
- **3 maps × 3 bosses**, plus an **Endless mode**: stacking curses, 8 "night mutations", elite affixes, biome rifts and 4 endless-only **Abyss Lords** with 13 unique attack patterns.
- **Easter egg**: lose once to unlock a secret skin, a tribute to the Claude Code pixel mascot. That character belongs to Anthropic and is excluded from the MIT license (see [NOTICE.md](NOTICE.md)).
- **Tech**: spatial hashing, cached glow sprites, gem merging, hitstop and screen shake, a boss-pattern state machine with telegraphs, a one-command single-file bundler (`node tools/bundle.mjs`), and a Playwright smoke test driven by `#debug` hooks.

**Play:** [GitHub Pages](https://gujixuan12-rgb.github.io/ember-vigil/) · [Official version with global leaderboard](https://nuomii.top/games/ember-vigil/)

**Run locally:** `python3 -m http.server 8000`, then open http://localhost:8000. You can also just open `index.html` directly.

**License:** code is MIT © gujixuan12-rgb. The "Xiaoke" (Clawd) character is © Anthropic and not covered. Fonts are SIL OFL via Google Fonts.

---

## 关于 · About

由 **Tessel Works** 制作。

Made by **Tessel Works**.

- 网站 / Website：[nuomii.top](https://nuomii.top)：更多小游戏和工具
- 抖音 / Douyin：「糯米小克」（抖音号 nuomii.top）
