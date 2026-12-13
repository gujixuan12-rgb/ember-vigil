# NOTICE · 第三方素材说明

## 字体 / Fonts

界面字体随仓库提供在 `fonts/` 目录，均为 SIL Open Font License 1.1（许可证原文在同目录 `OFL-*.txt`）：
ZCOOL QingKe HuangYou（站酷庆科黄油体）、Noto Sans SC（思源黑体）、Chakra Petch。文件是按游戏用到的字做的子集；子集里没有的字由系统字体补上。

UI fonts are bundled in `fonts/` as subsets (all SIL OFL 1.1; license texts are next to the files). The game no longer loads anything from Google Fonts.

## 美术与音效 / Art & audio

游戏内全部美术都是运行时用 Canvas 代码画出来的，全部音效用 WebAudio 实时合成，没有使用任何外部图片或音频素材。

All art is drawn procedurally with Canvas 2D at runtime and all sound effects are synthesized with WebAudio; no external image or audio assets are used.
