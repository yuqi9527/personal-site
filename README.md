# 个人主页

一个纯手写的单页个人网站：深色主题、滚动式布局，从首屏到联系方式全部在一页里完成。

面向课程《开发工具与工程实践》期末作品，同时也是我自己的第一版个人主页。

- **仓库**：<https://github.com/yuqi9527/personal-site>

## 项目简介

- **形式**：单页滚动，6 个板块（首屏 / 关于 / 技能 / 作品 / 生活 / 联系）
- **特点**：不需要安装任何东西，不需要构建，双击 `index.html` 就能看
- **依赖**：零。没有框架、没有 CDN、没有外部字体和图标库，断网也能完整显示

## 技术栈

| 部分 | 用什么 | 说明 |
| --- | --- | --- |
| 结构 | HTML5 | 语义化标签：`header` / `main` / `section` / `figure` / `footer` |
| 样式 | 原生 CSS3 | CSS 变量管理配色、Flex + Grid 布局、媒体查询做响应式 |
| 交互 | 原生 JavaScript | 约 100 行，只负责进度条、导航高亮、滚动进场 |
| 图标/图片 | 本地文件 | 图标用文字和 CSS 绘制，图片全部放在 `images/` |

## 目录结构

```
个人网站/
├── index.html      页面结构（全站唯一页面）
├── style.css       全部样式
├── main.js         全部交互
├── favicon.ico     浏览器标签页图标
├── images/         图片素材
│   ├── avatar.jpg        头像（800×800）
│   ├── project-00.png    作品封面·云中之旅（1280×720，游戏截图）
│   ├── project-01~03.svg 作品封面（1200×750，矢量）
│   └── life-01~06.svg    生活主题图（800×800，矢量）
└── README.md       本文件
```

## 本地预览

直接双击 `index.html` 即可，不需要启动本地服务器。

如果改完样式没看到变化，按 `Ctrl + F5` 强制刷新一次（浏览器缓存）。

## 内容怎么改

- **文字**：全部在 `index.html`，按板块从上到下排列（首屏 → 关于 → 技能 → 作品 → 生活 → 联系），改文字不用动样式
- **配色**：`style.css` 顶部的 `:root`，六个色值控制全站
- **图片**：放在 `images/`。头像保持 1:1；封面里除了 `project-00.png` 是游戏截图，其余都是 SVG 矢量图，用文本编辑器打开就能改里面的文字和配色，缩放不会糊

改完记得 `Ctrl + F5` 强刷一次。

## 设计说明

- **配色**：深色底 `#0f172a` + 卡片 `#1e293b` + 单一强调色 `#38bdf8`，全站只有一套颜色规则，改起来只动 `style.css` 顶部的 `:root` 变量。
- **字体**：只用系统自带字体，不加载网络字体，避免演示时网络不畅导致的排版跳变。
- **响应式**：在 1024px 和 760px 两个断点切换，手机上单列显示、导航变成可横向滑动的一排。
- **降级**：内容默认可见，滚动动画只是"锦上添花"；如果脚本没加载成功，页面依然完整可读。

## 部署

纯静态站点，不需要 Node.js、不需要数据库、不需要任何运行时环境。服务器上只需要 Nginx 和 git，全程命令行完成。

### 1. 安装 Nginx

```bash
sudo apt update && sudo apt install -y nginx git
sudo systemctl enable --now nginx
nginx -v
```

### 2. 拉取代码

```bash
sudo git clone https://github.com/yuqi9527/personal-site.git /var/www/personal-site
sudo chmod -R o+rX /var/www/personal-site
```

服务器上的代码只读，所有修改都在本地完成后 push，服务器只执行 `git pull`。

### 3. 配置站点

新建 `/etc/nginx/sites-available/personal-site`：

```nginx
server {
    listen 80 default_server;
    server_name _;
    root /var/www/personal-site;
    index index.html;
    charset utf-8;

    location / {
        try_files $uri $uri/ =404;
    }

    # 仓库里的 .git 不对公网开放
    location ~ /\.(git|gitignore) {
        deny all;
        return 404;
    }
}
```

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/personal-site /etc/nginx/sites-enabled/personal-site
sudo nginx -t
sudo systemctl reload nginx
```

### 4. 放行端口并访问

```bash
sudo ufw allow 80/tcp
curl -I http://127.0.0.1
```

云服务器还需要在控制台安全组入方向放行 TCP 80——安全组和系统防火墙是两套规则，只开其中一个外部仍然访问不到。

### 5. 后续更新

```bash
# 本地
git add -A && git commit -m "..." && git push

# 服务器
sudo git -C /var/www/personal-site pull
```

Nginx 直接读文件，`pull` 完刷新浏览器就是新版，不需要 reload。
