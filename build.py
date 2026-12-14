"""Build dist/镜牢手册.html from this repository using Python 3.10+."""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / 'dist' / '镜牢手册.html'


def read(name: str) -> str:
    # Normalize BOM and source line endings across platforms.
    return (ROOT / name).read_text(encoding='utf-8-sig')


def inline_json(data: dict) -> str:
    # Keep JSON text from terminating a script element or opening an HTML comment.
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False).replace('<', r'\u003c')


def inject(template: str, sections: dict[str, str]) -> str:
    """Insert the original template's markers once, without parsing inserted text."""
    for marker in sections:
        if template.count(marker) != 1:
            raise ValueError(f'模板必须包含且仅包含一个 {marker}')
    pattern = '|'.join(re.escape(key) for key in sections)
    return re.sub(pattern, lambda m: sections[m.group(0)], template)


def validate(data: dict, images: dict) -> None:
    credit = data['translation']
    if credit['source'].rsplit('/', 1)[-1] != str(data['version']):
        raise ValueError('汉化署名链接与资料版本不一致')
    gifts, packs = data['gifts'], data['packs']
    ids = {g['id'] for g in gifts}
    if not ids or len(ids) != len(gifts):
        raise ValueError('饰品数据为空或 ID 重复')
    if not packs or len(packs) != len({p['id'] for p in packs}):
        raise ValueError('卡包数据为空或 ID 重复')
    for row in gifts + packs:
        for key in ('pic', 'overlay'):
            if (key == 'pic' or row.get(key)) and row[key] not in images:
                raise ValueError(f"{row['name']} 缺少图片 {row[key]}")
    for key, encoded in images.items():
        image = base64.b64decode(encoded, validate=True)
        if image[:4] != b'RIFF' or image[8:12] != b'WEBP':
            raise ValueError(f'无效的 WebP 图片 {key}')
    for pack in packs:
        for field in ('gifts', 'clearGifts', 'eventGifts', 'normalExcluded', 'fixedGifts', 'specialChoices'):
            if missing := set(pack.get(field, [])) - ids:
                raise ValueError(f"{pack['name']} 的 {field} 包含未知饰品 {missing}")
    for gift in gifts:
        if not gift['levels'] or len(gift['levels']) != len(gift['levelNames']):
            raise ValueError(f"{gift['name']} 缺少强化说明")
        for recipe in gift['recipes']:
            if not recipe or not set(recipe) <= ids or gift['id'] in recipe:
                raise ValueError(f"{gift['name']} 的合成配方无效")
        if any(term not in data['terms'] for level in gift['terms'] for term in level):
            raise ValueError(f"{gift['name']} 引用了未知术语")
    if set(data['hints']) != {str(g['id']) for g in gifts if g['recipes']}:
        raise ValueError('合成提示与配方不匹配')
    teams = data['teams']
    if len(teams) != len({team['name'] for team in teams}):
        raise ValueError('队伍名称重复')
    for team in teams:
        members = team['ids']
        if (team['group'] not in ('阵营', '人格', '机制') or not members or
                len(set(members)) != len(members) or not set(members) <= ids or
                any(not team['notes'].get(str(i)) for i in members)):
            raise ValueError(f"{team['name']} 的队伍标签或说明无效")
    allowed = set('烧伤 流血 震颤 破裂 沉沦 呼吸法 充能 斩击 突刺 打击'.split())
    for key, styles in data['extra'].items():
        if int(key) not in ids or not set(styles) <= allowed or not data['notes'].get(key):
            raise ValueError(f'附加流派错误 {key}')
    score = 0
    for rule in data['rules']:
        floor_score = sum(item['score'] for item in rule['items'])
        score += floor_score
        if (floor_score, score) != (rule['score'], rule['total']):
            raise ValueError(f"第 {rule['floor']} 层制约分数不一致")
    if score != 60:
        raise ValueError('MD8 满制约分数应为 60')


def build() -> bytes:
    data = json.loads(read('data/guide.json'))
    images = json.loads(read('data/images.json'))
    validate(data, images)
    icon = (ROOT / 'assets' / 'don.png').read_bytes()
    if not icon.startswith(b'\x89PNG\r\n\x1a\n'):
        raise ValueError('assets/don.png 不是 PNG 图像')
    icon_uri = 'data:image/png;base64,' + base64.b64encode(icon).decode('ascii')
    template = read('index.html')
    # guide.ico is used by the Windows shell. The HTML uses the PNG directly.
    icon_tag = '<link rel="icon" type="image/png" href="' + icon_uri + '">'
    template, count = re.subn(r'<link\s+rel="icon"[^>]*>', icon_tag, template)
    if count != 1:
        raise ValueError('index.html 应有一个网页图标标签')
    css = '\n'.join(read(name) for name in ('app.css', 'lineup.css', 'ticket.css'))
    app = inject(read('app.js'), {
        '/*LINEUP*/': read('lineup.js'),
        '/*TICKET*/': read('ticket.js'),
        '/*MIT*/': json.dumps(read('LICENSE')).replace('<', r'\u003c'),
    })
    html = inject(template, {
        '/*STYLE*/': css,
        '/*DATA*/': f'const D={inline_json(data)}, photos={inline_json(images)};',
        '/*MATCH*/': read('match.js'),
        '/*APP*/': app,
    })
    return html.encode('utf-8')


def import_art(path: Path) -> None:
    # Read the embedded table as JSON. Do not load or execute the release page.
    html = path.read_text(encoding='utf-8-sig')
    _, marker, tables = html.partition('<script>const D=')
    if not marker:
        raise ValueError('找不到镜牢手册内嵌数据')
    raw = tables.partition(';</script>')[0].rpartition(', photos=')[2]
    images = json.loads(raw)
    data = json.loads(read('data/guide.json'))
    wanted = {r[k] for r in data['gifts'] + data['packs'] for k in ('pic','overlay') if r.get(k)}
    if set(images) != wanted:
        raise ValueError('图像与源码版本不匹配，请使用同一版本的离线包')
    validate(data, images)
    (ROOT / 'data' / 'images.json').write_text(json.dumps(images, indent=2)+'\n', encoding='utf-8')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description='构建镜牢手册离线版')
    cli.add_argument('--from-html', type=Path, help='首次构建时提供同版本 Release 中的镜牢手册.html')
    args = cli.parse_args()
    if args.from_html:
        import_art(args.from_html)
    if not (ROOT / 'data' / 'images.json').is_file():
        cli.error('请先从同版本 Release 解压镜牢手册.html，再使用 --from-html 指定它')
    content = build()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(content)
    (OUTPUT.parent / 'licenses').mkdir(exist_ok=True)
    for name in ('使用说明.txt', 'NOTICE.md', 'LICENSE', 'licenses/LLC-LICENSE.txt'):
        shutil.copyfile(ROOT / name, OUTPUT.parent / name)
    print(f'{OUTPUT.relative_to(ROOT).as_posix()} ({len(content)} bytes)')
    print('SHA-256', hashlib.sha256(content).hexdigest())
