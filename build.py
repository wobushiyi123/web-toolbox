"""从单一源码 index.html 生成前台只读版与管理后台版，并生成初始发布数据。

用法：python build.py
产物：
  dist/index.html           前台（/）：展示全部工具 + 背景上传/切换，无任何管理入口
  dist/admin/index.html     后台（/admin/）：完整管理功能（Nginx Basic Auth 保护）
  dist/api/published.json   前台首次加载使用的默认发布数据
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')
SRC = os.path.join(ROOT, 'index.html')


def main():
    src = open(SRC, encoding='utf-8').read()

    assert "var SITE_MODE = 'admin';" in src, '缺少 SITE_MODE 标记'
    public = src.replace("var SITE_MODE = 'admin';", "var SITE_MODE = 'public';", 1)
    public = public.replace(
        '<title>工具台 · 我的网页工具收藏</title>',
        '<title>工具台 · 网页工具收藏</title>',
        1,
    )
    assert "var SITE_MODE = 'public';" in public

    os.makedirs(os.path.join(DIST, 'admin'), exist_ok=True)
    os.makedirs(os.path.join(DIST, 'api'), exist_ok=True)
    open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8').write(public)
    open(os.path.join(DIST, 'admin', 'index.html'), 'w', encoding='utf-8').write(src)

    m = re.search(r'var RAW_ITEMS = (\[.*?\]);', src, re.S)
    assert m, '未找到 RAW_ITEMS'
    raw = json.loads(m.group(1))
    items = []
    for i, row in enumerate(raw):
        name, url, desc, cat = (list(row) + ['', '', '', '未分类'])[:4]
        url = url.strip()
        if url.startswith('//'):
            url = 'https:' + url
        elif not re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', url):
            url = 'https://' + url
        items.append({
            'id': 't-' + format(i, 'x'),
            'name': name.strip(),
            'url': url,
            'desc': (desc or '').strip(),
            'category': (cat or '未分类').strip(),
            'icon': '',
            'tags': [],
            'pinned': False,
        })
    pub_path = os.path.join(DIST, 'api', 'published.json')
    if os.path.exists(pub_path) and os.path.getsize(pub_path) > 0:
        # 已存在发布数据时保留它（线上由管理员在后台「发布到前台」维护，构建不得覆盖）
        old = json.load(open(pub_path, encoding='utf-8'))
        print('built: public=%d bytes, admin=%d bytes, published=kept %d items' % (
            len(public.encode('utf-8')), len(src.encode('utf-8')), len(old.get('items') or [])
        ))
        return
    payload = {'items': items, 'cats': None, 'home': None, 'at': 0}
    open(pub_path, 'w', encoding='utf-8').write(
        json.dumps(payload, ensure_ascii=False, separators=(',', ':'))
    )
    print('built: public=%d bytes, admin=%d bytes, published=%d items' % (
        len(public.encode('utf-8')), len(src.encode('utf-8')), len(items)
    ))


if __name__ == '__main__':
    main()
