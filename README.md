# web-toolbox · 个人网页工具收藏平台

把收藏夹、知乎回答、虫部落帖子里的链接整理成一个单文件网页工具台：1022 条链接、28 个分类，苹果风格 + 科技白配色，支持浅色/深色主题。

## 访问地址

- GitHub 仓库：https://github.com/wobushiyi123/web-toolbox
- 阿里云（ECS + Nginx 静态托管）：https://toolbox.wangtiehan.cn/

## 特性

- 单文件 `index.html`，原生 HTML/CSS/JS，零外部依赖，可直接双击打开或静态托管
- 实时搜索（空格分词 AND，匹配名称/描述/分类/标签/域名），快捷键 `/` 与 `Ctrl+K`
- 侧栏分类固定顺序、计数、选中态；桌面端悬停分类可预览该分类前 8 个工具缩略卡片
- 置顶星标、最近打开记录、添加/编辑/删除、JSON 导出/导入合并/恢复默认
- 数据存 `localStorage`（键 `toolbox:items:v10`），版本升级时自动按网址迁移置顶标记
- 浅色「科技白」与深色「深空蓝黑」两套主题，卡片图标六档冷色
- 内嵌 favicon（64px PNG + SVG + 180px Apple Touch Icon）与四色渐变方块品牌标识

## 文件

| 文件 | 说明 |
| --- | --- |
| `index.html` | 全部页面、样式、逻辑与 1022 条数据 |
| `icon.svg` | 应用图标源文件（蓝色渐变底 + 四色渐变方块） |

## 本地使用

直接双击打开 `index.html` 即可，无需构建。数据改动会保存在浏览器本地。

- 导出：底部「导出」按钮下载 JSON 备份
- 导入：底部「导入」按钮选择 JSON，合并进现有清单
- 清空：底部「恢复默认」回到内置的 1022 条

## 部署到服务器

```bash
# 示例：上传到 Nginx 静态目录
scp index.html root@<服务器IP>:/opt/toolbox/index.html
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
