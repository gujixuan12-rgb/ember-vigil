# NOTICE · 第三方形象与素材说明

## 小克（Clawd）形象不在 MIT 许可范围内

本仓库代码以 MIT 许可发布（见 [LICENSE](LICENSE)），**但以下内容除外**：

- `xiaoke.js`、`poses.js`、`xk-hero.js` 中绘制的角色「小克」，其造型是 **Anthropic** 的 Claude Code 官方像素形象（Clawd）。
- 该形象及相关商标归 **Anthropic, PBC** 所有。本游戏中的彩蛋外观属于粉丝向的同人致敬，与 Anthropic 无官方关联，也未获其背书。
- MIT 许可**不授予**你使用该形象的任何权利。如果你要二次分发或商用本游戏，请删除彩蛋外观「小克」（皮肤 id `pyro_xiaoke`）及上述三个文件，或自行确认获得了相应授权。

## The "Xiaoke" (Clawd) character is NOT covered by the MIT license

The code in this repository is MIT-licensed, **except** for the character drawn by `xiaoke.js`, `poses.js` and `xk-hero.js`. Its design is the official Claude Code pixel mascot (Clawd), which belongs to **Anthropic, PBC**. It appears here as a fan tribute easter-egg skin; this project is not affiliated with or endorsed by Anthropic. The MIT license grants no rights to that character. If you redistribute or commercialize this game, remove the `pyro_xiaoke` skin and those three files, or obtain permission yourself.

## 字体 / Fonts

界面字体通过 Google Fonts 在线加载，均为 SIL Open Font License 1.1：
ZCOOL QingKe HuangYou（站酷庆科黄油体）、Noto Sans SC（思源黑体）、Chakra Petch。仓库内不包含字体文件；无法访问 Google Fonts 时会回落到系统字体。

UI fonts are loaded from Google Fonts at runtime (all SIL OFL 1.1). No font files are bundled.

## 美术与音效 / Art & audio

游戏内全部美术都是运行时用 Canvas 代码画出来的，全部音效用 WebAudio 实时合成，没有使用任何外部图片或音频素材。

All art is drawn procedurally with Canvas 2D at runtime and all sound effects are synthesized with WebAudio; no external image or audio assets are used.
