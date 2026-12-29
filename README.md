# polk-x

一个简洁、注重排版的 [Hugo](https://gohugo.io/) 博客主题。

在线演示：[leviathan.vip](https://leviathan.vip/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="demo-dark.png">
  <img src="demo.png" alt="polk-x 主题首页截图">
</picture>

## 功能

- 首页和标签页按日期倒序归档文章，支持分页
- 文章页自动生成目录，并链接上一篇和下一篇
- 点击正文图片可以放大、缩放和拖动
- 明暗主题跟随系统设置，并记住访客的手动选择
- 所有代码块都可以一键复制，支持触屏和键盘操作
- 表格和长代码块在窄屏上可以横向滚动
- 可以只用键盘浏览，并为读屏软件标注了页面结构
- 可选的 Atom 订阅、站点图标和副标题
- CSS 和 JS 带内容指纹和子资源完整性校验

## 快速开始

在已有的 Hugo 站点中添加主题：

```bash
git submodule add https://github.com/leviathan0992/hugo-theme-polk-x.git themes/polk-x
```

以后克隆站点时加上 `--recurse-submodules`，或在克隆后运行 `git submodule update --init`，否则主题目录是空的。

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
hugo server -D   # -D 会同时显示草稿
```

首页默认列出 `posts` 目录下的文章，可用 `homeSections` 改成其他栏目。已在 Hugo `0.153.2` 和 `0.173.2` 上测试。

### 更新主题

```bash
git submodule update --remote themes/polk-x
```

预览确认后，提交 `themes/polk-x` 的变化，站点就会固定使用这个版本。

## 配置

以下参数都写在 `params` 下，均为可选项。

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `subtitle` | — | 显示在站点标题下方，并附加到首页的 `<title>` 中。 |
| `description` | — | 页面的 `description` 元信息。 |
| `keywords` | — | 页面的 `keywords` 元信息，可以写字符串或列表。文章设置了 `tags` 时，优先使用文章标签。 |
| `homeSections` | `["posts"]` | 首页和 Atom 订阅收录的栏目，例如 `["blog", "notes"]`。 |
| `since` | — | 页脚版权的起始年份，例如 `2018`。不设置时只显示当前年份。 |
| `separator` | `-` | 页面标题与站点名称之间的分隔符。 |
| `author` | 站点 `title` | Atom 订阅中的作者名称。 |
| `favicon` | — | 站点图标路径，例如放在 `static/` 下的 `/favicon.png`。 |
| `rss` | — | Atom 订阅路径，见 [Atom 订阅](#atom-订阅)。 |

`favicon` 和 `rss` 可以写站点内的相对路径，部署到子目录时会自动补上 `baseURL` 中的路径前缀；也可以写外部绝对地址，原样使用。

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
  favicon: "/favicon.png"   # 需要自行放到 static/favicon.png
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

草稿请设置 `draft: true`，普通构建会排除草稿。

### 图片

图片可以放在两个位置：

- 放在 `static/` 下，用 `![说明](/images/example.png)` 引用。
- 和文章放在同一目录，例如 `content/posts/hello/index.md` 和 `content/posts/hello/example.png`，用 `![说明](example.png)` 引用。

主题会给这些图片补上 `baseURL` 中的路径前缀，并为 PNG、JPEG、GIF 和 WebP 写入宽高，避免加载时页面跳动。直接写的 `<img>` 标签和 `figure` 短代码不经过这一步。

### 独立页面

“关于”这类页面直接放在 `content/` 下，例如 `content/about.md`，地址是 `/about/`。它们使用和文章相同的正文样式，但不显示目录和上下篇，也不会出现在首页。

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

订阅文件生成在 `public/atom.xml`，每个页面的 `<head>` 中都会带上订阅链接。
订阅收录最近发布的 20 篇文章。修改旧文后，在文章头部更新 `lastmod`，订阅中的更新时间就会随之改变；不设置时使用发布日期。

## 自定义

在站点根目录放一个与主题同路径的文件，就可以覆盖主题的对应文件。例如，站点中的 `assets/css/style.css` 会完整替换主题的样式表，Hugo 不会合并两份文件。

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

覆盖页面模板时，定义 `content` 块即可沿用主题的页头和页脚，内容会放在 `<main>` 中。需要自行控制页头和页脚时，定义 `main` 块。

主题没有内置评论系统。需要评论时，覆盖 `layouts/partials/article.html` 即可。

## 来源和许可

基于 [hexo-theme-polk](https://github.com/chunqiuyiyu/hexo-theme-polk)，使用 [MIT 许可证](LICENSE)。
