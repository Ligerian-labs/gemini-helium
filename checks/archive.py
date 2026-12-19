"""Verify the offline site's links, screenshot indexes and published scorecard."""
import csv
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
GALLERY = ROOT/'screenshots'


class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        self.links.extend(value for name, value in attrs if name in ('href', 'src', 'poster') and value)


def local_links(page):
    text = page.read_text(encoding='utf-8')
    if page.suffix == '.md':
        links = re.findall(r'\]\(([^)]+)\)', text)
    else:
        parser = Resources()
        parser.feed(text)
        links = parser.links
    for link in links:
        url = urlsplit(link)
        if url.scheme or url.netloc or not url.path:
            continue
        target = (page.parent/unquote(url.path)).resolve()
        assert target.is_relative_to(ROOT) and target.exists(), (page, link)
        yield target


def check_scores():
    data = (ROOT/'comparison/data.js').read_text().removeprefix('window.bench = ')
    tasks = json.loads(data.strip().removesuffix(';'))['tasks']
    runs = {run['key']: run for task in tasks for run in task['runs']}
    with (ROOT/'briefs/scorecard.csv').open(newline='', encoding='utf-8') as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == len(runs) == 15
    for row in rows:
        key = row['study'] + '__' + row['model']
        run = runs.pop(key)
        for column, field in [('artifact','source'), ('render','video')]:
            path = (ROOT/'briefs'/row[column]).resolve()
            assert path == ROOT/'comparison'/run[field] and path.is_file(), key
        for field in ('sheet', 'poster'):
            assert (ROOT/'comparison'/run[field]).is_file(), key
        assert run['visual'] == int(row['visual_quality_1_to_5']), key
        assert run['timing'] == int(row['timing_1_to_5']), key
        source = ROOT/'comparison'/run['source']
        assert hashlib.sha256(source.read_bytes()).hexdigest() == row['sha256'], key
        assert hashlib.sha256((source.parent/'prompt.txt').read_bytes()).hexdigest() == row['prompt_sha256'], key


if __name__ == '__main__':
    folders = [ROOT/d for d in ('01_REFERENCE','02_SVG','03_PRODUCT','04_ATTENTION',
                              '05_WEBGL','briefs','comparison','checks','exports','screenshots')]
    files = [*ROOT.glob('*.*'), *(p for d in folders for p in d.rglob('*') if p.is_file())]
    pages = [p for p in files if p.suffix in ('.md','.html')]
    images = {p for p in files if p.suffix in ('.jpg','.png')}
    for page in pages:
        targets = set(local_links(page))
        if page.parent == GALLERY:
            assert not images - targets, (page, images - targets)
    check_scores()
    print(f'{len(pages)} pages and documents, {len(images)} indexed images, 15 runs verified')
