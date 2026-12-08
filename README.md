# 有迹 YOUJI

年度总结展示站，使用 Next.js、React、Tailwind CSS、Motion、Three.js 和 Lenis，构建为静态网页。

## 当前内容

- 首页：品牌标题与动态封面轮播。
- 完整案例：如流、百度搜索、千千静听、百度地图四套互动报告；末页继续上滑可进入下一个案例。
- 模板画廊：双排滚动封面与动态预览。
- 制作流程、输出形式、创作入口、常见问题与页脚。
- 支持响应式布局、明暗主题及减少动态效果设置。

## 开发与预览

需要 Node.js 22+。安装依赖后启动开发环境：

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3100
```

构建静态网站：

```sh
npm run build
```

输出目录为 `out/`。双击 `启动预览.command` 可在 `http://127.0.0.1:3100` 预览构建结果。

## 文件位置

- `app/`：页面入口、布局和全局样式。
- `components/`：主站页面组件。
- `lib/`：主题、动态效果和元信息配置。
- `public/album-covers/`、`public/showcase/`：主站封面、视频和案例背景。
- `public/little-prince/`、`public/baidu-report/`、`public/qianqian-report/`、`public/map-footprints/`：四套报告的源码与运行资源。

报告资源由页面和视频配置引用；分享导出、静态回退、音乐及字体许可文件也属于运行所需内容。修改源码或资源后重新构建，保持 `public/` 与发布目录 `out/` 一致。

## GitHub Pages

仓库包含 `.github/workflows/deploy-pages.yml`。在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**，推送到 `main` 后会自动构建和发布。

工作流会从 Pages 配置读取站点地址和项目路径，支持 `https://用户名.github.io/仓库名/`。本地预览默认仍使用根路径；部署时通过 `NEXT_PUBLIC_BASE_PATH` 和 `NEXT_PUBLIC_SITE_URL` 设置对应地址。

## 加载与缓存

完整案例仅在进入视野且激活后加载，页内视频和转场按相邻页面准备。首页只播放当前卡片视频，其他卡片先显示静态画面。封面使用像素一致的无损 WebP。

生产构建后会生成带文件内容版本的 `sw.js`：浏览器只缓存实际访问过的资源，不批量下载全站素材；图片、脚本等缓存上限约 64 MB，短视频缓存上限约 64 MB。视频缓存支持 Range 分段读取，完整下载视频等超过 8 MB 的媒体直接走网络。每次部署更新文件版本，网页优先检查网络新版本；开发环境不注册 Service Worker。

首屏恢复了原模板的 Loading 进度和卡片堆叠效果，图片与首页共用同一套视频首帧。它只等待首页封面、字体和卡片渲染准备完成，随后释放滚动；网络较慢时可选择进入网页。减少动态效果设置下跳过加载动效。

报告背景与装饰图采用无损 WebP；视频在保持像素尺寸、帧率、帧数和时长的前提下进行高质量重编码，只有画质检查合格且体积降低的片段才替换。透明 WebM 转场保留原编码。
