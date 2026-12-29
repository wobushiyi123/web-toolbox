# web-toolbox · 个人网页工具收藏平台

把收藏夹、知乎回答、虫部落帖子里的链接整理成一个单文件网页工具台：1022 条链接、28 个分类，苹果风格 + 科技白配色，支持浅色/深色主题。

## 访问地址

- GitHub 仓库：https://github.com/wobushiyi123/web-toolbox
- 前台（只读展示全部工具 + 背景上传/切换）：https://toolbox.wangtiehan.cn/
- 管理后台（Nginx Basic Auth 保护）：https://toolbox.wangtiehan.cn/admin/

## 特性

- 原生 HTML/CSS/JS，零前端外部依赖；单一源码 `index.html` 经 `build.py` 生成前台只读版与管理后台版
- **前台 / 后台分离**：
  - 前台 `https://toolbox.wangtiehan.cn/`：默认展示全部 1022 个工具，支持分类浏览/搜索与背景上传、切换背景、深浅主题；不提供任何新增、编辑、导入导出或管理入口
  - 后台 `https://toolbox.wangtiehan.cn/admin/`：Nginx Basic Auth 鉴权后进入与之前版本完全一致的操作界面——右上角直接点「添加工具」、侧栏「新建」与「导出 / 导入 / 恢复默认」、卡片操作按钮与拖拽、分类拖拽排序/嵌套、自定义常用、12 小时点击排名；顶部另加一个「发布到前台」按钮，把当前工具与分类同步到公开首页
- 首页「我的常用」：完全手动自定义，勾选/顺序由你决定（首次未自定义时按打开次数取前 10 作初始种子）；在管理后台可批量搜索勾选与排序，添加工具时默认勾选「同时加入首页常用」，添加后立即可见
- 实时搜索（空格分词 AND，匹配名称/描述/分类/标签/域名），快捷键 `/` 与 `Ctrl+K`
- 侧栏分类：任意层级只要有子分类就显示折叠箭头（展开朝下、折叠朝右，状态持久化），点箭头只折叠/展开，点分类名字同时选中并折叠/展开；新建或拖入子分类时自动展开父链保证可见；悬停分类可预览前 8 个工具缩略卡片
- 卡片操作（仅管理后台）：加入/移出首页常用、置顶、**移动到其他分类**（文件夹图标弹出分类菜单，或直接把卡片拖到左侧分类）、编辑、删除；移动为事务式提交——先确认写入成功再从原分类移除，失败则回滚不丢数据；父分类视图按子分类分组展示
- 分类内每 12 小时按点击重排：每 12 小时依据本周期点击次数重算一次排名快照（同次数按最近打开、累计次数、置顶，新工具排在末尾等下次纳入）；快照有效期内顺序保持稳定，点击只就地更新「近12h N 次」徽标、不跳动，跨过 12 小时自动重算（存 `toolbox:rank:v1`）；首页「我的常用」仍完全按手动顺序，不受影响
- 最近打开记录（浏览模式保留，管理后台可清空记录）
- 数据存 `localStorage`：`toolbox:items:v10`（条目）、`toolbox:cats:v1`（分类树：顺序 / 子项 / 折叠态 / 自定义分类）、`toolbox:home:v1`（首页常用 id 顺序）、`toolbox:usage:v1`（打开次数）；清单版本升级时自动按网址迁移置顶标记；写入失败时明确报错并保留原数据
- 浅色「科技白」与深色「深空蓝黑」两套主题，卡片图标六档冷色
- 背景主题：默认使用 `assets/bg-default.jpg` 作背景，顶部图片按钮可切换「渐变 / 默认图片 / 自传图片」，支持本地上传多张背景图（存 `localStorage`）与删除，随时按图换主题
- 内嵌 favicon（64px PNG + SVG + 180px Apple Touch Icon）与四色渐变方块品牌标识

## 文件

| 文件 | 说明 |
| --- | --- |
| `index.html` | 单一源码（管理后台版），含全部页面、样式、逻辑与 1022 条数据 |
| `build.py` | 由源码生成 `dist/index.html`（前台只读）、`dist/admin/index.html`（后台）与 `dist/api/published.json` |
| `server.js` | 发布数据服务（Node 16 零依赖，仅监听 `127.0.0.1:3299`） |
| `toolbox.conf` | Nginx 站点配置（`/admin/` 与 `POST /api/publish` 启用 Basic Auth） |
| `toolbox-publish.service` | systemd 单元，托管 `server.js` |
| `icon.svg` | 应用图标源文件（蓝色渐变底 + 四色渐变方块） |
| `assets/bg-default.jpg` | 默认背景图（可替换） |

## 本地使用

```bash
python build.py
```
直接双击 `dist/index.html`（前台）或 `dist/admin/index.html`（后台）即可，无需后端；后台数据改动保存在浏览器本地，点「发布到前台」后写入 `/var/lib/toolbox/published.json` 供所有访客读取。

## 部署到服务器

```bash
python build.py
# 上传 dist/index.html -> /opt/toolbox/index.html
# 上传 dist/admin/index.html -> /opt/toolbox/admin/index.html
# 上传 server.js -> /opt/toolbox/server.js
# 上传 toolbox-publish.service -> /etc/systemd/system/toolbox-publish.service
# 上传 toolbox.conf -> /etc/nginx/conf.d/toolbox.conf
# 上传 dist/api/published.json -> /var/lib/toolbox/published.json
systemctl daemon-reload && systemctl enable --now toolbox-publish
nginx -t && systemctl reload nginx
```

管理员账号密码由 Nginx `auth_basic_user_file /etc/nginx/.toolbox_admin.htpasswd` 管理（不写入仓库），可用 `openssl passwd -apr1` 生成后更新；Nginx worker 需对该文件有读权限（建议 `root:nginx 640`）。

## 数据来源

Chrome 书签导出、Edge 收藏夹导出、知乎「好用到爆的网站」保存页、虫部落帖（thread-25501 / thread-25016 RSS 源），以及手动补充的若干站点。已去重、清洗标题、补品牌名与中文描述并归类。

## 数据安全说明（2026-12-29 修复）
- 线上真实数据以 `/var/lib/toolbox/published.json` 为准（当前 `backups/published-2026-12-29.json` 有备份：847 工具 / 20 顶层分类 / 15 常用）。
- `build.py` 已改为不覆盖已有的 `dist/api/published.json`，避免重新构建/部署把线上整理好的分类与工具冲成内置初始清单。
- `server.js` 每次收到 `/api/publish` 前自动把旧文件备份为 `published.json.bak`。
- 后台首次在无本地缓存的浏览器打开时，会自动拉取 `/api/published.json` 作为初始清单，不再回退到内置 1022 条默认清单。
