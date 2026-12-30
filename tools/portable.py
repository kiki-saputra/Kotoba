"""Build one self-contained HTML file with standard Python 3."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def encode(value):
    return json.dumps(value, ensure_ascii=False).replace('<', r'\u003c')


def build(patterns=None):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    scripts = []

    def stylesheet(match):
        return '<style>\n' + (ROOT / match[1]).read_text(encoding='utf-8') + '</style>'

    def script(match):
        source = (ROOT / match[1]).read_text(encoding='utf-8')
        if match[1] == 'latihan/kalimat.js' and patterns:
            pack = json.loads(patterns.read_text(encoding='utf-8'))
            if pack.get('kihongoPola') != 1 or not isinstance(pack.get('jenis'), dict):
                raise ValueError('Paket pola tidak valid')
            marker = 'const bawaan = null;'
            if marker not in source:
                raise ValueError('Pengaturan pola tidak ditemukan')
            source = source.replace(marker, 'const bawaan = ' + encode(pack['jenis']) + ';')
        scripts.append(source)
        return ''

    html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', stylesheet, html)
    html = re.sub(r'<script defer src="([^"]+)"></script>', script, html)
    papers = {f.stem: json.loads(f.read_text(encoding='utf-8'))
              for f in sorted((ROOT / 'soal').glob('*.txt'))}
    scripts.insert(0, 'window.kihongoSoal = ' + encode(papers) + ';')
    for name in ('kaiwa-mei.js', 'latihan-audio.js'):
        scripts.append((ROOT / 'audio' / name).read_text(encoding='utf-8'))
    if any('</script' in code.lower() for code in scripts):
        raise ValueError('Penutup script di dalam kode JavaScript')
    bundle = '\n'.join('<script>\n' + code + '\n</script>' for code in scripts)
    return html.replace('</body>', bundle + '\n</body>')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--patterns', type=Path, help='Paket pola untuk salinan pribadi')
    parser.add_argument('--output', type=Path, default=ROOT / 'dist/Kihongo.html')
    args = parser.parse_args()
    if args.output.resolve() == ROOT / 'index.html':
        parser.error('Gunakan nama yang berbeda dari index.html')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(build(args.patterns), encoding='utf-8')
