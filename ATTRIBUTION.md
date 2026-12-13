# 开源署名与许可说明（Attribution & Licenses）

本项目基于以下开源资产构建，各部分分别遵循其原始开源协议：

## 1. 3D 人体肌肉模型 — `assets/anatomy.glb`

- 来源：经由 [abhitsian/kinetic-atlas](https://github.com/abhitsian/kinetic-atlas) 与 [JohanBellander/BodyExplorer](https://github.com/JohanBellander/BodyExplorer) 获取的 Draco 压缩解剖模型（含 467 块独立命名肌肉网格）。
- 原始数据署名：
  - **BodyParts3D**, © The Database Center for Life Science (DBCLS), licensed under **CC Attribution-Share Alike 2.1 Japan**.
  - **Z-Anatomy** by Gauthier Kervyn, licensed under **CC BY-SA 4.0**.
- 许可协议：**CC BY-SA**（2.1 JP / 4.0）。对网格数据的任何修改与再分发均须保持相同的 CC BY-SA 协议。

## 2. 头部雕塑模型 — `assets/head.glb`

- 来源：Lee Perry-Smith, [Infinite-Realities](https://ir-ltd.net/)（随 Three.js 分发的 `LeePerrySmith.glb`）。
- 许可协议：**CC BY 3.0**（署名即可再分发与修改）。

## 3. Three.js 渲染库 — `vendor/`

- 来源：[three.js](https://github.com/mrdoob/three.js) r169（含 `GLTFLoader`、`DRACOLoader`、`OrbitControls`、`BufferGeometryUtils` 及 Draco WASM 解码器）。
- 许可协议：**MIT License**。

## 4. 动作轨迹演示外链

- 本站动作演示外链跳转至 [MuscleWiki](https://musclewiki.com/) 官方公开动作页面查看 2D 动作轨迹，本站未抓取或存储任何 MuscleWiki 视频/图片资源。

## 5. 本项目前端代码

- `index.html`、`styles.css`、`app.js`、`exercises.js`、`preview.py` 采用 **MIT License**。
