# 走进演播室 · ON AIR

Yuye 的滚动漫画作品页：一名播音生的十二幕。黑白版画排线 + 红色渗入，
三层视差、滚动镜头倾斜、长按点亮、选声线全站变色、作品筛选。

在线：https://kangjunshu.github.io/on-air/

## 结构

```
index.html              页面外壳（顶栏 / 索引 / 光标标签）
src/
  main.js               入口：场景构建、滚动渲染、视差、全部交互
  data/scenes.js        十二幕数据（文案、图片路径、控件类型）
  components/extras.js  每幕附加控件与作品陈列组件
  styles/main.css       全部样式
assets/
  scene-01.svg … scene-12.svg   十二幕动漫插画（独立文件）
.github/workflows/pages.yml     推送到 main 自动发布 GitHub Pages
```

图片说明：插画原图为 WebP，因推送通道只支持 UTF-8 文本，
每张图以 SVG 外壳独立成文件（内嵌 WebP 数据），浏览器照常渲染，
换图时替换对应 `assets/scene-XX.svg` 即可。

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

无构建步骤，ES Modules 直接运行；所有资源均为相对路径，
在 GitHub Pages 项目子路径（/on-air/）下可直接工作。
