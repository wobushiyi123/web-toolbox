# web-toolbox · 个人网页工具收藏平台

把收藏夹、知乎回答、虫部落帖子里的链接整理成一个单文件网页工具台：1022 条链接、28 个分类，苹果风格 + 科技白配色，支持浅色/深色主题。

## 访问地址

- GitHub 仓库：https://github.com/wobushiyi123/web-toolbox
- 阿里云（ECS + Nginx 静态托管）：https://toolbox.wangtiehan.cn/

## 特性

- 单文件 `index.html`，原生 HTML/CSS/JS，零外部依赖，可直接双击打开或静态托管
- 首页「常用网址 Top 10」：按打开次数（次数相同按最近打开时间）自动排序，记录不足时用置顶与清单顺序补足；卡片带名次徽标与所属分类
- 实时搜索（空格分词 AND，匹配名称/描述/分类/标签/域名），快捷键 `/` 与 `Ctrl+K`
- 侧栏分类：拖动排序；拖到另一个分类中间成为其子项（支持多级，带缩进与引导线）；拖到底部「移为顶级分类」可取消嵌套；悬停右侧按钮可重命名 / 新建子分类 / 删除（空分类）；「新建」可自建分类并指定上级；悬停分类可预览前 8 个工具缩略卡片
- 卡片操作：置顶、**移动到其他分类**（文件夹图标弹出分类菜单）、编辑、删除；父分类视图会按子分类分组展示
- 最近打开记录、JSON 导出/导入合并/恢复默认
- 数据存 `localStorage`：`toolbox:items:v10`（条目）、`toolbox:cats:v1`（分类树：顺序 / 子项 / 自定义分类）、`toolbox:usage:v1`（打开次数）；清单版本升级时自动按网址迁移置顶标记
- 浅色「科技白」与深色「深空蓝黑」两套主题，卡片图标六档冷色
- 背景主题：默认使用 `assets/bg-default.jpg` 作背景，顶部图片按钮可切换「渐变 / 默认图片 / 自传图片」，支持本地上传多张背景图（存 `localStorage`）与删除，随时按图换主题
- 内嵌 favicon（64px PNG + SVG + 180px Apple Touch Icon）与四色渐变方块品牌标识

## 文件

| 文件 | 说明 |
| --- | --- |
| `index.html` | 全部页面、样式、逻辑与 1022 条数据 |
| `icon.svg` | 应用图标源文件（蓝色渐变底 + 四色渐变方块） |
| `assets/bg-default.jpg` | 默认背景图（可替换） |

## 本地使用

直接双击打开 `index.html` 即可，无需构建。数据改动会保存在浏览器本地。

- 导出：底部「导出」按钮下载 JSON 备份
- 导入：底部「导入」按钮选择 JSON，合并进现有清单
- 清空：底部「恢复默认」回到内置的 1022 条

## 部署到服务器

```bash
# 示例：上传到 Nginx 静态目录（含背景图）
scp index.html root@<服务器IP>:/opt/toolbox/index.html
scp -r assets root@<服务器IP>:/opt/toolbox/
```

Nginx 站点配置：

```nginx
server {
    listen 80;
    server_name _;
    root /opt/toolbox;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }
    gzip on;
    gzip_types text/html;
}
```

## 数据来源

Chrome 书签导出、Edge 收藏夹导出、知乎「好用到爆的网站」保存页、虫部落帖（thread-25501 / thread-25016 RSS 源），以及手动补充的若干站点。已去重、清洗标题、补品牌名与中文描述并归类。
