# polk-x

一个简洁、注重排版的 [Hugo](https://gohugo.io/) 博客主题。

在线演示：[www.leviathan.vip](https://www.leviathan.vip/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="demo-dark.png">
  <img src="demo.png" alt="polk-x 主题首页截图">
</picture>

## 功能

- 首页和标签页按日期倒序归档文章，支持分页
- 文章页自动生成目录，并链接上一篇和下一篇
- 正文图片支持点击放大、缩放和拖动
- 明暗主题跟随系统设置，并保存访客的手动选择
- 代码块支持一键复制，兼容触屏和键盘操作
- 表格和长代码块在窄屏上支持横向滚动
- 支持键盘浏览，页面结构适配读屏软件
- 可选的 Atom 订阅、站点图标和副标题
- CSS 和 JS 带内容指纹和子资源完整性校验

## 快速开始

在已有的 Hugo 站点中添加主题：

```bash
git submodule add https://github.com/leviathan0992/hugo-theme-polk-x.git themes/polk-x
```

克隆已包含该主题的站点时，请使用 `git clone --recurse-submodules`，或在克隆后执行 `git submodule update --init` 初始化主题。

在 `hugo.yaml` 中启用：

```yaml
baseURL: "https://example.com/"
title: "我的博客"
theme: "polk-x"

markup:
  highlight:
    noClasses: false   # 使用主题自带的代码高亮配色

menu:
  main:
    - { name: "首页", url: "/", weight: 10 }
    - { name: "标签", url: "/tags/", weight: 20 }
```

创建第一篇文章并启动预览：

```bash
hugo new content posts/hello-world.md
hugo server -D   # -D：包含草稿
```

首页默认列出 `posts` 目录下的文章，可通过 `homeSections` 指定其他栏目。主题已在 Hugo `0.153.2` 和 `0.173.2` 上测试。

### 更新主题

```bash
git submodule update --remote themes/polk-x
```

更新后请先预览站点，再提交 `themes/polk-x` 的变更，以锁定所用的主题版本。

## 配置

以下参数都写在 `params` 下，均为可选项。

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `subtitle` | — | 显示在站点标题下方，并附加到首页的 `<title>` 中。 |
| `description` | — | 页面的 `description` 元信息。 |
| `keywords` | — | 页面的 `keywords` 元信息，支持字符串或列表。文章设置了 `tags` 时，优先使用文章标签。 |
| `homeSections` | `["posts"]` | 首页和 Atom 订阅收录的栏目，例如 `["blog", "notes"]`。 |
| `since` | — | 页脚版权的起始年份，例如 `2018`。不设置时只显示当前年份。 |
| `themeCredit` | `true` | 在页脚显示主题链接，设为 `false` 可隐藏。 |
| `separator` | `-` | 页面标题与站点名称之间的分隔符。 |
| `author` | 站点 `title` | Atom 订阅中的作者名称。 |
| `favicon` | — | 站点图标路径，例如放在 `static/` 下的 `/favicon.png`。 |
| `rss` | — | Atom 订阅路径，见 [Atom 订阅](#atom-订阅)。 |

`favicon` 和 `rss` 支持站内路径和外部绝对地址。站内路径会自动添加 `baseURL` 中的路径前缀，外部地址保持不变。

<details>
<summary>完整配置示例</summary>

```yaml
baseURL: "https://example.com/"
title: "我的博客"
theme: "polk-x"
locale: "zh-CN"   # Hugo < 0.158 请改用 languageCode

pagination:
  pagerSize: 20

permalinks:
  posts: "/:year/:month/:day/:contentbasename/"   # 需要 Hugo >= 0.144，旧版本可用 :slug

taxonomies:
  tag: "tags"

markup:
  highlight:
    noClasses: false
    lineNos: false

params:
  subtitle: "记录代码与生活"
  description: "个人博客"
  keywords: "博客, 技术"
  homeSections: ["posts"]
  since: 2018
  separator: "-"
  favicon: "/favicon.png"   # 对应 static/favicon.png
  rss: "/atom.xml"

# 生成 /atom.xml
outputs:
  home: ["HTML", "ATOM"]

mediaTypes:
  "application/atom+xml":
    suffixes: ["xml"]

outputFormats:
  ATOM:
    mediaType: "application/atom+xml"
    baseName: "atom"
    isPlainText: true
    rel: "alternate"

menu:
  main:
    - { name: "首页", url: "/", weight: 10 }
    - { name: "标签", url: "/tags/", weight: 20 }
    - { name: "关于", url: "/about/", weight: 30 }   # 对应 content/about.md
```

</details>

## 写作

### 文章头部

```yaml
---
title: "Hello World"
date: 2026-01-01T10:00:00+08:00
tags: ["hugo", "博客"]
toc: false   # 目录默认开启
---
```

设置 `draft: true` 可将文章标记为草稿，正式构建不包含草稿。

### 图片

图片支持两种存放方式：

| 存放位置 | 引用方式 |
| --- | --- |
| `static/images/example.png` | `![说明](/images/example.png)` |
| `content/posts/hello/example.png`，与文章 `index.md` 同目录 | `![说明](example.png)` |

主题会自动添加 `baseURL` 中的路径前缀，并为 PNG、JPEG、GIF 和 WebP 图片写入宽高，以避免加载时的布局偏移。该处理仅适用于 Markdown 图片语法，不包括 HTML `<img>` 标签和 `figure` 短代码。

### 独立页面

独立页面存放在 `content/` 根目录，例如 `content/about.md` 对应 `/about/`。独立页面与文章使用相同的正文样式，但不显示目录和上下篇链接，也不列入首页。

## Atom 订阅

将以下配置合并到 `hugo.yaml`：

```yaml
params:
  rss: "/atom.xml"

outputs:
  home: ["HTML", "ATOM"]

mediaTypes:
  "application/atom+xml":
    suffixes: ["xml"]

outputFormats:
  ATOM:
    mediaType: "application/atom+xml"
    baseName: "atom"
    isPlainText: true
    rel: "alternate"
```

订阅文件生成于 `public/atom.xml`，所有页面的 `<head>` 均包含订阅链接。订阅收录最近发布的 20 篇文章，不包含未设置日期的文章，更新时间取自文章头部的 `lastmod`，未设置时使用发布日期。

## 自定义

在站点根目录创建与主题路径相同的文件，即可覆盖主题中的对应文件。覆盖为整体替换，Hugo 不会合并文件内容。例如，站点中的 `assets/css/style.css` 会完全取代主题样式表。

| 路径 | 用途 |
| --- | --- |
| `assets/css/style.css` | 页面布局、明暗主题、代码高亮 |
| `assets/js/main.js` | 主题切换、代码复制、图片放大 |
| `assets/js/theme-init.js` | 首次绘制前设置主题 |
| `layouts/_default/_markup/render-image.html` | 图片路径、尺寸和懒加载 |
| `layouts/_default/baseof.html` | 页面骨架 |
| `layouts/_default/list.html` | 首页、栏目和标签文章列表 |
| `layouts/_default/terms.html` | 标签索引 |
| `layouts/partials/article.html` | 文章正文、目录和上下篇 |
| `layouts/posts/single.html` | `posts` 栏目的文章页 |
| `layouts/_default/single.html` | 其他栏目的文章页和独立页面 |
| `layouts/partials/home-sections.html` | 首页和订阅收录的栏目 |
| `layouts/partials/locale.html` | 站点语言，兼容新旧 Hugo |
| `layouts/partials/` 其他文件 | `<head>`、页眉、页脚、分页、文章目录 |
| `layouts/index.atom.xml` | Atom 订阅 |

自定义页面模板时，定义 `content` 块可保留主题的页眉和页脚，其内容输出在 `<main>` 元素中；定义 `main` 块可替换包括页眉和页脚在内的整个页面主体。

主题未内置评论系统，可通过覆盖 `layouts/partials/article.html` 接入。

## 来源和许可

基于 [hexo-theme-polk](https://github.com/chunqiuyiyu/hexo-theme-polk)，使用 [MIT 许可证](LICENSE)。
